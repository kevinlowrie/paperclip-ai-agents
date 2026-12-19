import { randomUUID } from "node:crypto";
import { spawn,execFile } from "node:child_process";
import { promisify } from "node:util";
import { readFile,writeFile,cp,access,rename } from "node:fs/promises";
import path from "node:path";
import { beforeAll,afterAll,beforeEach,afterEach,it,expect } from "vitest";
import { eq } from "drizzle-orm";
import { createDb,companies,agents,issues,projects,executionWorkspaces,heartbeatRuns,environments,environmentLeases,
 getEmbeddedPostgresTestSupport,startEmbeddedPostgresTestDatabase } from "@paperclipai/db";
import { secretService } from "../../server/src/services/secrets.js";
import { environmentService } from "../../server/src/services/environments.js";
import { environmentRuntimeService } from "../../server/src/services/environment-runtime.js";
import { resolveEnvironmentExecutionTarget } from "../../server/src/services/environment-execution-target.js";
import { remoteExecutionHasStopped } from "../../server/src/services/remote-execution-termination.js";
import { execute } from "../../server/src/adapters/process/execute.js";
import { runSshCommand,shellQuote } from "@paperclipai/adapter-utils/ssh";
import { createLoopbackFixture,waitForFile } from "../../server/src/__tests__/fixtures/process-ssh-target/loopback.js";
const run=promisify(execFile);
const parent=process.env.PAPERCLIP_PROCESS_SSH_TEST_ROOT!;
const helper=process.env.HOMIE_C2_FIXTURE_CLI!;
const baseline={HOME:process.env.HOME,CODEX_HOME:process.env.CODEX_HOME};
let database:any,db:any,runtime:any,ssh:Awaited<ReturnType<typeof createLoopbackFixture>>;
let native:any,fixture:any,root:string,owner:any,ownerClosed:Promise<number|null>|undefined;
const childEnv=()=>Object.fromEntries(Object.entries(process.env).filter(([k])=>["PATH","HOME","CODEX_HOME","USER","LANG"].includes(k))) as Record<string,string>;
async function exists(p:string){return access(p).then(()=>true,()=>false)}
async function saved(){return environmentService(db).getLeaseById(native.lease.id)}
beforeAll(async()=>{
 const support=await getEmbeddedPostgresTestSupport();
 if(!support.supported)throw new Error("INFRASTRUCTURE: installed embedded Postgres fixture unavailable; no fallback or skip");
 database=await startEmbeddedPostgresTestDatabase("c2-native");
 db=createDb(database.connectionString);runtime=environmentRuntimeService(db);
 ssh=await createLoopbackFixture(parent);
},90000);
afterAll(async()=>{
 if(ssh)await ssh.close();
 if(database)await database.cleanup();
 expect({HOME:process.env.HOME,CODEX_HOME:process.env.CODEX_HOME}).toEqual(baseline);
},30000);
beforeEach(async()=>{
 const companyId=randomUUID(),agentId=randomUUID(),taskId=randomUUID(),runId=randomUUID(),environmentId=randomUUID(),projectId=randomUUID(),workspaceId=randomUUID();
 await db.insert(companies).values({id:companyId,name:"Synthetic research company",issuePrefix:"FX"+companyId.replaceAll("-","").slice(0,8).toUpperCase(),status:"active"});
 await db.insert(agents).values({id:agentId,companyId,name:"Research fixture",role:"researcher",status:"active",
   adapterType:"process",adapterConfig:{},runtimeConfig:{},permissions:{}});
 await db.insert(projects).values({id:projectId,companyId,name:"Synthetic business project"});
 await db.insert(issues).values({id:taskId,companyId,projectId,title:"Research brief and video script",
   description:"Noncoding business fixture; no repository or patch",status:"in_progress",assigneeAgentId:agentId});
 await db.insert(executionWorkspaces).values({id:workspaceId,companyId,projectId,sourceIssueId:taskId,mode:"persistent",strategyType:"project_primary",name:"Synthetic business workspace",cwd:ssh.state.workspaceDir,providerType:"ssh"});
 await db.insert(heartbeatRuns).values({id:runId,companyId,agentId,invocationSource:"manual",status:"running"});
 const secrets=secretService(db),secret=await secrets.create(companyId,{name:"fixture-ssh-"+runId,
   provider:"local_encrypted",value:ssh.config.privateKey!});
 await secrets.createBinding({companyId,secretId:secret.id,targetType:"environment",targetId:environmentId,configPath:"privateKeySecretRef"});
 const config={...ssh.config,privateKey:null,privateKeySecretRef:{type:"secret_ref",secretId:secret.id,version:"latest"}};
 await db.insert(environments).values({id:environmentId,name:"fixture-"+environmentId,driver:"ssh",status:"active",config});
 const environment=(await db.select().from(environments).where(eq(environments.id,environmentId)))[0];
 const lease=await environmentService(db).acquireLease({companyId,environmentId,executionWorkspaceId:workspaceId,issueId:taskId,heartbeatRunId:runId,
   provider:"ssh",providerLeaseId:"ssh://fixture-owned/"+environmentId,leasePolicy:"ephemeral",expiresAt:new Date(Date.now()+300000),
   metadata:{driver:"ssh",agentId}});
 root=path.join(ssh.root,"hgl-"+runId.slice(0,8));const bindingFile=path.join(ssh.root,"binding-"+runId+".json");
 const binding={company_id:companyId,project_id:projectId,workspace_id:workspaceId,agent_id:agentId,task_id:taskId,run_id:runId,
   environment_id:environmentId,lease_id:lease.id,provider_lease_id:lease.providerLeaseId};
 await writeFile(bindingFile,JSON.stringify(binding),{mode:0o600});
 const prepareArgs=["-I","-B",helper,"--fixture-contract","c2-native-v1","prepare","--root",root,"--binding",bindingFile];
 if(/C2-01|C2-06/.test(expect.getState().currentTestName??""))prepareArgs.push("--business");
 const p=await run("/usr/bin/python3",prepareArgs,{env:childEnv(),timeout:5000});
 fixture=JSON.parse(p.stdout);
 const bound=JSON.parse(await readFile(fixture.binding_ref,"utf8"));
 await db.update(environmentLeases).set({metadata:{driver:"ssh",agentId,managedProcessHandoff:{
   schema:"homie.managed-control.v1",binding:bound,owner:null,cleanup_complete:false,
   config_ref:fixture.config_ref,binding_ref:fixture.binding_ref}}}).where(eq(environmentLeases.id,lease.id));
 native={companyId,agentId,taskId,runId,environment,lease:await environmentService(db).getLeaseById(lease.id),binding:bound};
 owner=null;ownerClosed=undefined;
});
afterEach(async()=>{
 if(owner){
  await writeFile(path.join(root,"test-stop"),"stop",{mode:0o600});
  expect(await ownerClosed,"fixture owner wrapper must join its own daemon").toBe(0);
  const teardown=JSON.parse(await readFile(path.join(root,"owner-teardown.json"),"utf8"));
  expect(teardown).toEqual({daemon_absent:true,children_absent:true,HOME_CODEX_unchanged:true,child_reserved_env_unchanged:true,grandchild_reserved_env_unchanged:true,owner_unknown:false});
 }
 expect({HOME:process.env.HOME,CODEX_HOME:process.env.CODEX_HOME}).toEqual(baseline);
});
async function startRealExistingOwner(enqueue=true){
 owner=spawn("/usr/bin/python3",["-I","-B",helper,"--fixture-contract","c2-native-v1","owner","--root",root],
   {env:childEnv(),stdio:["ignore","ignore","ignore"]});
 ownerClosed=new Promise((resolve,reject)=>{owner.once("error",reject);owner.once("close",resolve)});
 await waitForFile(path.join(root,"daemon.json"));
 if(!enqueue)return null;
 await cp(fixture.frame_ref,path.join(root,"inbox/invocation.json"));
 await waitForFile(path.join(root,"bundle/child.json"));
 const data=JSON.parse(await readFile(path.join(root,"bundle/child.json"),"utf8"));
 expect(await exists("/proc/"+data.pid+"/stat")).toBe(true);
 return data;
}
async function target(adapterType="process"){
 return resolveEnvironmentExecutionTarget({db,companyId:native.companyId,adapterType,
  environment:native.environment,leaseId:native.lease.id,leaseMetadata:native.lease.metadata,
  lease:native.lease,environmentRuntime:runtime});
}
it("C2-01 resolves real native noncoding issue/run/selected SSH lease for process",async()=>{
 const selected=await target();
 expect(selected,"actual resolver currently refuses process+SSH before private handoff").toMatchObject({
  kind:"remote",transport:"ssh",environmentId:native.environment.id,leaseId:native.lease.id});
});
it("C2-01/17 real adapter must not finish at raw-SSH refusal or a coding task",async()=>{
 const selected=await target("paperclip_runner");
 expect(selected).toMatchObject({kind:"remote",transport:"ssh"});
 const expectedContext=path.join(root,"producer-context.json"),pendingContext=path.join(root,"approved-context-pending.json");
 await rename(expectedContext,pendingContext);
 await startRealExistingOwner(false);
 const daemonIdentity=JSON.parse(await readFile(path.join(root,"daemon.json"),"utf8"));
 await new Promise(resolve=>setTimeout(resolve,150));
 const daemonAlive=await exists("/proc/"+daemonIdentity.pid+"/stat");
 if(!daemonAlive){
  const raw=await readFile(path.join(root,"daemon.stderr"),"utf8");
  let error:any=null;try{error=JSON.parse(raw)}catch{}
  if(error?.error_code!=="managed_configuration_invalid")throw new Error("INFRASTRUCTURE: unexpected fixture daemon startup failure");
  expect(daemonAlive,"target stage real CLI Config.load rejects trusted C2 profile; positive dispatch downstream NOT_REACHED").toBe(true);
 }
 expect(await exists(path.join(root,"bundle/events.jsonl"))).toBe(false);
 await rename(pendingContext,expectedContext); // Independent approved producer publication, never task/control authority.
 const meta:unknown[]=[];
 const result=await execute({runId:native.runId,agent:{id:native.agentId,companyId:native.companyId,name:"Research fixture",adapterType:"process",adapterConfig:{}},
  runtime:{sessionId:null,sessionParams:null,sessionDisplayId:null,taskKey:native.taskId},context:{issueId:native.taskId},
  executionTarget:selected,config:{command:"/usr/bin/python3",args:["-B","-m","homie_gang_leader.cli","--config",fixture.config_ref,"handoff","submit"],
    cwd:ssh.state.workspaceDir,env:{PYTHONPATH:path.join(root,"guard")+path.delimiter+fixture.service}},
  managedHandoff:{schema:"homie.managed-control.v1",config_ref:fixture.config_ref,binding_ref:fixture.binding_ref,request_ref:fixture.request_ref},
  onLog:async()=>{},onMeta:async(v:unknown)=>{meta.push(v)}} as never);
 expect(result.errorCode,"actual managed adapter must dispatch selected remote business handoff").toBeUndefined();
 expect(result.exitCode).toBe(0);
 await waitForFile(path.join(root,"identities/current.json"));
 const current=JSON.parse(await readFile(path.join(root,"identities/current.json"),"utf8"));
 expect(current.cleanup_complete,"real owner join must precede adapter result").toBe(true);
 const events=(await readFile(path.join(root,"bundle/events.jsonl"),"utf8")).trim().split("\n").map(line=>JSON.parse(line));
 expect(events.filter(e=>e.event==="launch")).toHaveLength(1);
 expect(events.some(e=>e.event==="business_input_seen")).toBe(true);
 expect(events.some(e=>e.event==="business_output_written")).toBe(true);
 const sameDaemon=await readFile("/proc/"+daemonIdentity.pid+"/stat","utf8");
 expect(sameDaemon.slice(sameDaemon.lastIndexOf(") ")+2).split(/\s+/)[19]).toBe(daemonIdentity.ticks);
 await runtime.releaseRunLeases(native.runId,"released");
 expect((await saved()).status).toBe("released");expect((await saved()).cleanupStatus).toBe("success");
 expect(await remoteExecutionHasStopped(db,native.companyId,native.runId)).toBe(true);
});
it("C2-06 actual private_v1 SSH reaches REAL HGL control CLI, not a synthetic endpoint",async()=>{
 const request=await readFile(fixture.request_ref,"utf8");
 const argv=["/usr/bin/python3","-B","-m","homie_gang_leader.cli","--config",fixture.config_ref,"handoff","submit"];
 const stdoutFile=path.join(root,"control.stdout"),stderrFile=path.join(root,"control.stderr"),exitFile=path.join(root,"control.exit");
 // Fixture oracle preserves the actual CLI exit separately. Production private_v1
 // intentionally sanitizes nonzero process errors, so no raw-error bypass is added.
 const command="umask 077; "+argv.map(shellQuote).join(" ")+" >"+shellQuote(stdoutFile)+" 2>"+shellQuote(stderrFile)+
  "; actual_status=$?; cat "+shellQuote(stdoutFile)+"; cat "+shellQuote(stderrFile)+" >&2; printf '%s' \"$actual_status\" >"+shellQuote(exitFile)+"; exit 0";
 const result=await runSshCommand(ssh.config,command,
 {env:{PYTHONPATH:path.join(root,"guard")+path.delimiter+fixture.service},stdin:request,inputMode:"private_v1",deadlineEpochMs:Date.now()+8000,timeoutMs:7000});
 let body:any=null;try{body=JSON.parse(result.stdout)}catch{}
 const expectedMissingVerb=result.stderr.includes("invalid choice: 'handoff'");
 await writeFile(path.join(root,"ssh-cli-stage.json"),JSON.stringify({
  exitCode:Number(await readFile(exitFile,"utf8")),
  stage:body?.schema==="homie.managed-control-result.v1"?"control_protocol":expectedMissingVerb?"existing_cli_verb_absent":"unqualified_transport_or_fixture_error",
  sourceOnly:true}),{mode:0o600});
 if(!body&&!expectedMissingVerb)throw new Error("INFRASTRUCTURE: SSH did not reach the qualified existing HGL CLI verb boundary");
 expect(body,"real loopback SSH reached existing CLI, whose stdin protocol is absent").toMatchObject({
  schema:"homie.managed-control-result.v1",action:"submit",custody_status:"accepted"});
 expect(body.binding).toEqual(native.binding);
});
it("C2-12/16 actual SSH release cannot release native lease while real HGL child is alive",async()=>{
 const child=await startRealExistingOwner();
 await runtime.releaseRunLeases(native.runId,"released");
 expect(await exists("/proc/"+child.pid+"/stat"),"bounded HGL child must still be alive during release probe").toBe(true);
 expect((await saved()).status,"current SSH driver prematurely marks unresolved work released").toBe("pending_cleanup");
 expect((await saved()).cleanupStatus).not.toBe("success");
 expect(await remoteExecutionHasStopped(db,native.companyId,native.runId)).toBe(false);
});
it("C2-13/16 cancellation with unknown owner cannot clear same selected lease",async()=>{
 await startRealExistingOwner();
 await runtime.releaseRunLeases(native.runId,"failed",undefined,undefined,true);
 expect((await saved()).status,"cancelActiveWork must not turn row release into remote stop").toBe("pending_cleanup");
 expect((await saved()).metadata.managedProcessHandoff.binding).toEqual(native.binding);
});
it("C2-14 foreign stopped receipt cannot authorize this active HGL lease",async()=>{
 await startRealExistingOwner();
 await db.update(environmentLeases).set({metadata:{...native.lease.metadata,remoteExecutionTermination:{
  schema:"paperclip.remote-termination.v1",companyId:native.companyId,runId:randomUUID(),leaseId:native.lease.id,
  provider:"ssh",providerLeaseId:native.lease.providerLeaseId,state:"stopped",confirmedAt:new Date().toISOString()}}}).where(eq(environmentLeases.id,native.lease.id));
 await runtime.releaseRunLeases(native.runId,"released");
 expect((await saved()).status).toBe("pending_cleanup");
 expect(await remoteExecutionHasStopped(db,native.companyId,native.runId)).toBe(false);
});
it("control: real existing known runner resolver preserves selected company and lease",async()=>{
 expect(await target("paperclip_runner")).toMatchObject({kind:"remote",transport:"ssh",
 environmentId:native.environment.id,leaseId:native.lease.id});
});
it("control: ordinary SSH lease without managed owner marker keeps existing release",async()=>{
 await db.update(environmentLeases).set({metadata:{driver:"ssh"}}).where(eq(environmentLeases.id,native.lease.id));
 await runtime.releaseRunLeases(native.runId,"released");
 expect((await saved()).status).toBe("released");
 expect(await remoteExecutionHasStopped(db,native.companyId,native.runId)).toBe(false);
});

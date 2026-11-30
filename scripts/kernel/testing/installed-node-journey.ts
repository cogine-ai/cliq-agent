import { writeSync as writeResourceDiagnostic } from 'node:fs';
import { replayScannedResourceLines } from './installed-resource-wire.js';
// Actual signed Linux installation, public authenticated v1 control, real Node
// verifier and owned HTTPS replies. Not a paid provider, complete fault matrix,
// default/ask policy, macOS, reboot or release-publisher qualification.
import assert from 'node:assert/strict';
import { spawn, spawnSync, type ChildProcess, type ChildProcessWithoutNullStreams, type SpawnSyncReturns } from 'node:child_process';
import { createHash, randomBytes, X509Certificate } from 'node:crypto';
import { constants, lstatSync, statfsSync, type BigIntStats } from 'node:fs';
import { chown, lstat, mkdir, open, readFile, readdir, readlink, stat, writeFile } from 'node:fs/promises';
import { createServer, type Server } from 'node:https';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { PR532_CPU_DIAGNOSTIC, readInstalledCpuJournal } from './installed-cpu-diagnostic.js';
import { buildInstalledClientDriver } from './installed-client-build.js';
import { isReplacementControlSocketHint } from './installed-control-readiness.js';
import { InstalledClientConsumerDeadlineError, InstalledClientDriverError, openInstalledClientConsumer } from './installed-client-consumer.js';
import { fixtureCommandJoinDiagnostic } from './fixture-command-diagnostic.js';
import { preparingGitNativeInputData } from './preparing-git-native.js';
import { DEFAULT_SANDBOX_RESOURCES } from '../../../src/kernel/control-submit.js';
import { decodeEnrollProcessCounters, runOwnedEnrollDiagnostic, type InstalledEnrollDiagnostic } from './installed-enroll-diagnostic.js';
import { canonicalJsonBytes, canonicalSha256 } from '../../../src/kernel/canonical.js';
import type { AuthorizationGrantSummaryV1, VerifierIdentityCreateRequest } from '../../../src/kernel/authorization.js';
import { decodeCredentialAuthorityOperation, decodeEndpointAuthorityOperation, type EndpointRegistrationV1 } from '../../../src/kernel/credential-authority.js';
import { digestOmitting, identityHash, sha256Bytes } from '../../../src/kernel/identity.js';
import { parseJsonStrict } from '../../../src/kernel/json.js';
import { decodeDeliveryPlan, type PublicationArenaBirthV1 } from '../../../src/kernel/publication.js';
import type { ArtifactDescriptorV1, RunSpec } from '../../../src/kernel/types.js';
import { decodeRunResult, decodeWorkspaceDiff } from '../../../src/state/result-artifacts.js';
import { buildInstalledProviderQualificationPackage, buildInstalledSupervisorPackage } from './installed-supervisor-package.js';
import type { InstalledModelPackageFixture } from './installed-model-package.js';
import { providerModelDefinition, type InstalledProviderModelDefinition } from '../installed-provider-model.js';
import { PROVIDER_JOURNEY_FILES, providerToolDiagnostic, InstalledProviderJourneyError, runInstalledProviderJourney, runInstalledDailyProviderJourney,
  type InstalledProviderJourneyContext } from './installed-provider-journey.js';
import { InstalledDailyCommandError, runInstalledDailyCommand } from './installed-daily-command.js';
import { installedServiceProfiles } from '../../../src/state/installed-services.js';
import { decodeInstalledInstallerDiagnostics, encodeInstalledInstallerDiagnostic, type InstalledInstallerDiagnostic } from './installed-install-diagnostics.js';
import { CredentialSecretScanError, createCredentialSecretScanner, copyCredentialSecretScanFailureDiagnostic,
  type CredentialSecretScanCode, type CredentialSecretScanFailureDiagnostic, type CredentialSecretScanFailureStage } from './credential-secret-scan.js';
import { CredentialSecretCorpusError, scanCredentialSecretCorpus, readCredentialSecretCorpusScanProgress,
  type CredentialSecretCorpusScanProgress } from './credential-secret-corpus.js';
import { InstalledWorkerIdentityObservationSupersededError, inspectInstalledWorkerIdentity, inspectInstalledWorkerLease, assertInstalledWorkerLeaseRenewed, inspectInstalledWorkerRetirement, inspectInstalledWorkerRetirementHistory, inspectInstalledWorkerLaunchIds, type InstalledWorkerIdentityInspection, type InstalledWorkerRetirementBinding } from './installed-worker-lease.js';
import { inspectInstalledOwnerHistory, waitForInstalledOwnerHistory, type InstalledOwnerHistoryReadStage } from './installed-read-control.js';
import { assertInstalledVerifierOutcome, InstalledVerifierOutcomeError } from './installed-verifier-result.js';
import { runInstalledDeliveryCases } from './installed-delivery-journey.js';
import { createInstalledPermissionResponder, runInstalledPermissionCases } from './installed-permission-journey.js';
import { INSTALLED_PERMISSION_PROFILE } from './installed-permission-result.js';
import { createInstalledMcpHttpHandler } from './installed-mcp-http.js';
import { createInstalledMcpModelResponder } from './installed-mcp-model.js';
import { runInstalledMcpCases, INSTALLED_MCP_PROFILE, type InstalledMcpContext } from './installed-mcp-journey.js';
import { runInstalledMcpStdioCases, INSTALLED_MCP_STDIO_PROFILE } from './installed-mcp-stdio-journey.js';
import { createInstalledMcpStdioModelResponder, INSTALLED_MCP_STDIO_MODEL_POSTS } from './installed-mcp-stdio-model.js';
import { runInstalledMcpRecoveryCases, INSTALLED_MCP_RECOVERY_PROFILE, INSTALLED_MCP_STATUS_USER_REPLAY_PROFILE } from './installed-mcp-recovery-journey.js';
import { prepareInstalledMcpRecoveryBirthObserver, type InstalledMcpRecoveryBirthSelector } from './installed-mcp-recovery-birth.js';
import { createInstalledMcpRecoveryModelResponder, INSTALLED_MCP_RECOVERY_MODEL_POSTS } from './installed-mcp-recovery-model.js';
import { createInstalledMcpRetryHttpHandler, MCP_RETRY_HTTP_PATH } from './installed-mcp-retry-http.js';
import { INSTALLED_MCP_CASES, type InstalledMcpCase } from './installed-mcp-responder.js';
import { assertInstalledUnusedDeliveryGrant, type InstalledPermissionEvidence } from './installed-permission-evidence.js';
import { inspectInstalledPermissionRecord, inspectInstalledMcpPreclaimRefusal, inspectInstalledMcpWorkerRetirementHistory } from './installed-worker-lease.js';
import { createInstalledDependencyResponder, installedDependencyPackage, INSTALLED_DEPENDENCY_PACKAGE_PATH,
  INSTALLED_DEPENDENCY_PROFILE, runInstalledDependencyCases } from './installed-dependency-journey.js';
import { createInstalledChildrenResponder, INSTALLED_CHILDREN_PROFILE, INSTALLED_CHILD_CASES, runInstalledChildCase } from './installed-children-journey.js';
import { assertInstalledDeliveryOutcome, InstalledDeliveryOutcomeError } from './installed-delivery-result.js';
import type { InstalledDeliveryVerifierRetirementIdentity } from './installed-delivery-result.js';
import type { InstalledVerifierRetirementIdentity } from './installed-verifier-evidence.js';
import { qualifyInstalledOwnerLinks, qualifyInstalledOwnerProcess } from './installed-owner-history.js';
import { startPublicationCrashObserver, startPublicationRetirementStopObserver } from './installed-publication-crash-observer.js';
import { assertInstalledPublicationCleanupRecovery, assertInstalledPublicationLateAudit, assertInstalledPublicationLateAuditRecovery,
  readInstalledPublicationProbeSample } from './installed-publication-recovery.js';
import { readInstalledNamespaceRetirementJournal, readInstalledOriginalRetirementJournal,
  readInstalledServerAuthenticationJournal } from './installed-publication-journal.js';
import { assessInstalledPublicationLateInterval, assertInstalledPublicationLateCausalOrder, readInstalledLatePublicationRetirementWindow, type InstalledPublicationLateDiagnostic } from './installed-publication-late-result.js';
import { inspectInstalledPublicationClaim, inspectInstalledRecoveredWorkerRetirement } from './installed-worker-lease.js';
import { inspectInstalledVerifierParentRetirement, type InstalledVerifierParentRetirementBinding } from './installed-worker-lease.js';
import { isOriginalPublicationFirstParentSignalBracket, isPublicationSignalActorJoinedWithinStop } from './installed-publication-retirement.js';
import { publicationClaimRetirementDiagnosticKey } from '../../../src/state/publication-retirement-diagnostics.js';
import { publicationEnvelopeLocations } from '../../../src/state/delivery-publication-progress.js';
import type { InstalledPublicationStopResult } from './installed-publication-stop-result.js';
import { projectInstalledRunProgress } from './installed-run-progress.js';
import { projectInstalledUnitStopObservation } from './installed-unit-stop-observation.js';
import { readInstalledBuiltinNativeFailureJournal, readInstalledStartupFailureJournal, readInstalledBuiltinWorkJournal, readInstalledAssemblyWorkJournal, readInstalledModelBrokerDiagnosticJournal, readInstalledPublicationStageJournal, readInstalledPublicationFailureJournal, readInstalledControlReadFailureJournal, readInstalledPublicationWorkJournal, readInstalledStoreDiagnosticJournal, readInstalledStoreStopPhaseJournal } from './installed-store-diagnostic-journal.js';
import { readInstalledMcpAdminJournal } from './installed-mcp-admin-journal.js';
import { installedReadOnlyGitCall, assertInstalledToolsOutcome, installedShellUtilitiesProbe } from './installed-tools-result.js';
import { INSTALLED_SKILLS_PROFILE, installedSkillIds, installedBundledSkill, installedToolsAndSkillsCalls,
  createInstalledSkillSources, assertInstalledSkillPrompt, assertInstalledSkillsOutcome } from './installed-skills.js';
import { installedBashStopCall, observeInstalledBash, assertInstalledBashStopped, type InstalledBashProcesses } from './installed-tools-stop.js';
import { NPM_DATA_RECIPE } from '../../../src/sandbox/npm-data-image.js';
import { PR532_BASE, PR532_CHECK_SOURCE, PR532_FILE, PR532_CHECK, PR532_REGISTRY, PR532_REGISTRY_BASE, PR532_REGISTRY_ID,
  readPr532PublisherInputs, runInstalledPr532Journey } from './installed-pr532-journey.js';
import { PR532_RUN_WALL_TIME_MS } from './provider-journey-input.js';
import { calculateModelCostMicros } from '../../../src/model/pricing.js';

type Recipe = { buildFixture: string; packageRoot: string; installerEntry: string; stateRoot: string; releaseKeysFile: string;
  controlDirectory: string; observer: string; storeFixture: string; publicationObserver: string; workspace: string; reportFile: string };
export type Ledger = { diagnosticOnly: true; fixture: string; fixtureIdentity: string; username: string;
  uid: number; gid: number; runnerUid: number; home: string; runJourney: Recipe };
type Response = { protocolVersion: 1; ok: boolean; method?: string; result?: Record<string, any>; error?: Record<string, unknown> };
type CaseKind = 'required_pass' | 'required_repair' | 'advisory_failure' | 'required_timeout';
type SourceCaseKind = CaseKind | 'ordinary_git' | 'ordinary_tools' | 'ordinary_tools_cancel' | 'ordinary_tools_restart' |
  'delivery_publish' | 'delivery_merge' | 'delivery_cancel' | 'delivery_git' | 'delivery_git_merge';
const sourceBehavior = (kind: SourceCaseKind): CaseKind =>
  kind === 'ordinary_git' || kind === 'ordinary_tools' || kind === 'ordinary_tools_cancel' || kind === 'ordinary_tools_restart' ||
    kind === 'delivery_publish' || kind === 'delivery_merge' || kind === 'delivery_cancel' || kind === 'delivery_git' || kind === 'delivery_git_merge' ? 'required_pass' : kind;
const environment = { PATH: '/usr/sbin:/usr/bin:/sbin:/bin', LANG: 'C', LC_ALL: 'C' };
const model = 'installed-node-verifier-fixture';
const imageFields = ['dev', 'ino', 'size', 'uid', 'gid', 'mode', 'nlink', 'mtimeNs', 'ctimeNs'] as const;
const sourceMetadata = (info: BigIntStats) => Object.fromEntries(imageFields.map(field => [field, info[field].toString()]));
const beforeText = "before the private edit\n";
const afterText = "after the private edit\n";
const fixedText = "fixed after the verifier feedback\n";
const cases: readonly SourceCaseKind[] = ['required_pass', 'required_repair', 'advisory_failure', 'required_timeout', 'ordinary_git'];
const deliverySources = ['delivery_publish', 'delivery_merge', 'delivery_cancel', 'delivery_git', 'delivery_git_merge'] as const;

async function verifyIndependentDataCopies(copies: readonly { filename: string; uid: number }[], ref: string, byteCount: number): Promise<void> {
  const inodes = new Set<string>();
  for (const copy of copies) {
    const metadata = await lstat(copy.filename, { bigint: true });
    assert(metadata.isFile() && !metadata.isSymbolicLink() && metadata.uid === BigInt(copy.uid) && metadata.nlink === 1n &&
      (metadata.mode & 0o7777n) === 0o400n && metadata.size === BigInt(byteCount));
    const handle = await open(copy.filename, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
    try {
      const stable = (value: BigIntStats) => imageFields.every(key => metadata[key] === value[key]);
      assert(stable(await handle.stat({ bigint: true })));
      const scratch = Buffer.allocUnsafe(1_048_576), hash = createHash('sha256'); let position = 0;
      while (position < byteCount) {
        const { bytesRead } = await handle.read(scratch, 0, Math.min(scratch.length, byteCount - position), position);
        assert(bytesRead > 0); position += bytesRead; hash.update(scratch.subarray(0, bytesRead));
      }
      assert.equal((await handle.read(scratch, 0, 1, position)).bytesRead, 0);
      assert.equal(position, byteCount); assert.equal(hash.digest('hex'), ref);
      assert(stable(await handle.stat({ bigint: true }))); assert(stable(await lstat(copy.filename, { bigint: true })));
    } finally { await handle.close(); }
    inodes.add(metadata.dev + ':' + metadata.ino);
  }
  assert.equal(inodes.size, copies.length, 'complete build/source/CAS custody objects must be independent real files');
}

async function bounded<T>(pending: Promise<T>, milliseconds: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  // Retain the actual awaiting callsite, not just the later timer callback,
  // for the existing closed source-frame diagnostic.
  const expired = new Error(label);
  try { return await Promise.race([pending, new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(expired), milliseconds);
  })]); } finally { clearTimeout(timer); }
}

export async function readLedger(filename: string): Promise<Ledger> {
  const held = await open(filename, constants.O_RDONLY | constants.O_NOFOLLOW);
  let ledger: Ledger;
  try {
    const info = await held.stat();
    assert(info.isFile() && info.uid === 0 && info.nlink === 1 && (info.mode & 0o7777) === 0o444 && info.size <= 65536);
    ledger = parseJsonStrict(await held.readFile('utf8')) as Ledger;
  } finally { await held.close(); }
  assert.equal(ledger.diagnosticOnly, true);
  for (const uid of [ledger.uid, ledger.gid, ledger.runnerUid]) assert(Number.isSafeInteger(uid) && uid > 0);
  assert.equal(ledger.uid, ledger.gid); assert.notEqual(ledger.uid, ledger.runnerUid);
  assert.match(ledger.fixture, /^\/var\/tmp\/cliq-systemd-probe\.[A-Za-z0-9]+$/u);
  const info = await lstat(ledger.fixture, { bigint: true });
  assert(info.isDirectory() && !info.isSymbolicLink() && info.uid === 0n && (info.mode & 0o7777n) === 0o755n);
  assert.equal(`${info.dev}:${info.ino}:${info.uid}`, ledger.fixtureIdentity);
  assert.equal(ledger.home, path.join(ledger.fixture, 'home'));
  assert.equal(ledger.username, `cliq-probe-${ledger.fixture.split('.').at(-1)!.toLowerCase()}`);
  const recipe = ledger.runJourney;
  assert.deepEqual(Object.keys(recipe).sort(), ['buildFixture', 'controlDirectory', 'installerEntry', 'observer',
    'packageRoot', 'publicationObserver', 'releaseKeysFile', 'reportFile', 'stateRoot', 'storeFixture', 'workspace'].sort());
  assert.equal(recipe.buildFixture, path.join(ledger.fixture, 'run-package-build'));
  assert.equal(recipe.packageRoot, path.join(recipe.buildFixture, 'package'));
  assert.equal(recipe.installerEntry, path.join(recipe.buildFixture, 'installed-runtime-installer.mjs'));
  assert.equal(recipe.stateRoot, path.join(ledger.home, '.cliq/kernel-v1'));
  assert.equal(recipe.releaseKeysFile, path.join(ledger.fixture, 'run-release-keys.json'));
  assert.equal(recipe.controlDirectory, path.join(ledger.home, 'probe/run-secret-service-control'));
  assert.equal(recipe.observer, path.join(ledger.fixture, 'cliq-credential-journey-observer'));
  assert.equal(recipe.storeFixture, path.join(ledger.fixture, 'cliq-credential-store-fixture'));
  assert.equal(recipe.publicationObserver, path.join(ledger.fixture, 'cliq-publication-cleanup-crash-observer'));
  const publicationObserver = await lstat(recipe.publicationObserver);
  assert(publicationObserver.isFile() && !publicationObserver.isSymbolicLink() && publicationObserver.uid === 0 && publicationObserver.gid === 0 &&
    publicationObserver.nlink === 1 && (publicationObserver.mode & 0o7777) === 0o555);
  const storeFixture = await lstat(recipe.storeFixture);
  assert(storeFixture.isFile() && !storeFixture.isSymbolicLink() && storeFixture.uid === 0 && storeFixture.gid === 0 &&
    storeFixture.nlink === 1 && (storeFixture.mode & 0o7777) === 0o555);
  assert.equal(recipe.workspace, path.join(ledger.home, 'probe/run-workspace'));
  assert(path.isAbsolute(recipe.reportFile) && path.basename(recipe.reportFile) === 'installed-run-journey.json');
  const output = await lstat(path.dirname(recipe.reportFile));
  assert(output.isDirectory() && !output.isSymbolicLink() && output.uid === 0 && (output.mode & 0o7777) === 0o755);
  return ledger;
}

export async function transferPackage(filename: string, uid: number, gid: number): Promise<void> {
  const before = await lstat(filename);
  assert(!before.isSymbolicLink() && (before.isDirectory() || before.isFile()));
  assert.equal(before.uid, 0); assert.equal(before.gid, 0);
  if (before.isDirectory()) {
    assert.equal(before.mode & 0o7777, 0o700);
    for (const name of await readdir(filename)) await transferPackage(path.join(filename, name), uid, gid);
  } else { assert.equal(before.nlink, 1); assert([0o400, 0o500].includes(before.mode & 0o7777)); }
  const held = await open(filename, constants.O_RDONLY | constants.O_NOFOLLOW | (before.isDirectory() ? constants.O_DIRECTORY : 0));
  try {
    const actual = await held.stat(); assert.equal(actual.dev, before.dev); assert.equal(actual.ino, before.ino);
    assert.equal(actual.uid, 0); assert.equal(actual.gid, 0); await held.chown(uid, gid);
  } finally { await held.close(); }
}




export type InstalledProviderNodeJourneyInput = Readonly<{
  definition: InstalledProviderModelDefinition; budgets: RunSpec['budgets']; secret: Buffer;
}>;

// Retained verifier-history readers below use the existing full-cut BUSY wait
// with a fixed one-second diagnostic ceiling. Only actual SQLITE_BUSY may
// yield; schema/identity/fence failures and all outer deadlines stay intact.
export async function runInstalledNodeJourney(filename: string, journeyKind: 'verifier' | 'builtin-node-probe' | 'delivery' | 'provider' | 'daily' | 'provider-daily' | 'permission' | 'mcp' | 'mcp-stdio' | 'mcp-recovery' | 'mcp-status-user-replay',
  options: Readonly<{ publicationRetirementDiagnostics?: true; publicationRetirementStop?: true; publicationRetirementLate?: true;
    npmDependencyArchive?: Buffer; pr532?: true; provider?: InstalledProviderNodeJourneyInput }> = {}): Promise<void> {
  assert.equal(process.platform, 'linux'); assert.equal(process.arch, 'x64');
  const mcpStatusUserReplay = journeyKind === 'mcp-status-user-replay', mcpRecoveryJourney = journeyKind === 'mcp-recovery' || mcpStatusUserReplay;
  const mcpJourney = journeyKind === 'mcp' || journeyKind === 'mcp-stdio' || mcpRecoveryJourney;
  assert(mcpJourney || journeyKind === 'builtin-node-probe' || journeyKind === 'verifier' || journeyKind === 'delivery' || journeyKind === 'provider' || journeyKind === 'daily' ||
    journeyKind === 'provider-daily' || journeyKind === 'permission');
  if (journeyKind === 'builtin-node-probe') assert.deepEqual(Object.keys(options), [], 'the builtin probe has one fixed real installed case');
  if (journeyKind === 'permission') assert.deepEqual(Object.keys(options), [], 'ordinary permission has one fixed owned campaign');
  if (mcpJourney) assert.deepEqual(Object.keys(options), [], 'installed MCP qualification has one fixed owned campaign');
  const dailyJourney = journeyKind === 'daily' || journeyKind === 'provider-daily';
  assert(!PR532_CPU_DIAGNOSTIC || journeyKind === 'daily' && options.pr532 === true && options.provider === undefined,
    'CPU diagnosis is restricted to the controlled PR532 fixture and cannot use a real provider');
  if (journeyKind === 'daily' && !options.pr532) assert.deepEqual(Object.keys(options), [], 'normal daily qualification has no alternate authority or scenario options');
  assert.deepEqual(Object.keys(options).sort(), [
    ...(options.publicationRetirementDiagnostics === true ? ['publicationRetirementDiagnostics'] : []),
    ...(options.publicationRetirementStop === true ? ['publicationRetirementStop'] : []),
    ...(options.publicationRetirementLate === true ? ['publicationRetirementLate'] : []),
    ...(options.npmDependencyArchive === undefined ? [] : ['npmDependencyArchive']),
    ...(options.provider === undefined ? [] : ['provider']),
    ...(options.pr532 === true ? ['pr532'] : []),
  ].sort());
  assert.equal(journeyKind === 'provider' || journeyKind === 'provider-daily', options.provider !== undefined);
  if (options.pr532) assert(dailyJourney && !options.npmDependencyArchive);
  if (options.provider) {
    assert.deepEqual(Object.keys(options).sort(), options.pr532 ? ['pr532', 'provider'] : ['provider'], 'real provider scope cannot borrow a fixture or fault campaign');
    providerModelDefinition(options.provider.definition);
    assert(Buffer.isBuffer(options.provider.secret) && options.provider.secret.length > 0 && options.provider.secret.length <= 4096);
  }
  if (options.publicationRetirementStop) assert.equal(options.publicationRetirementDiagnostics, true);
  if (options.publicationRetirementLate) assert.equal(options.publicationRetirementDiagnostics, true);
  assert(!options.publicationRetirementStop || !options.publicationRetirementLate);
  if (options.publicationRetirementDiagnostics) assert.equal(journeyKind, 'delivery');
  if (options.npmDependencyArchive) { assert(Buffer.isBuffer(options.npmDependencyArchive)); assert.equal(journeyKind, 'verifier'); }
  // Trusted disposable qualification composition only, including the three
  // owned delayed-volume campaigns. No runtime or public-wire option exists.
  const storeFailureDiagnostics = true;
  const pr532 = options.pr532 ? await readPr532PublisherInputs() : undefined;
  assert.equal(process.geteuid!(), 0);
  const ledger = await readLedger(filename), recipe = ledger.runJourney;
  const installedClientDriver = path.join(recipe.buildFixture, 'installed-control-client-driver.mjs');
  let publicationDeadlineRunId: string | undefined;
  const report: Record<string, any> = { diagnosticOnly: true, qualified: false, phase: 'installation',
    ordinaryGitFixtureProfile: journeyKind === 'verifier' ? 'verifier_four_plus_ordinary_git_v1' : 'delivery_three_plus_two_git_v1',
    scope: 'actual signed Linux installed Node required/advisory verifier, repair and exhausted timeout, fixed ordinary tools, frozen three-scope skills and CAS-only resource reads, explicit approval/input and original process interruption using public v1 UDS and owned HTTPS; not actual provider, release or complete I2/I1 fault qualification',
    actualProviderQualified: false, actualProviderBillingQualified: false, completeI1Qualified: false, completeI2Qualified: false,
    beforeVerifierReleaseStopCutQualified: false, allCrashCutsQualified: false, macosQualified: false, rebootQualified: false };
  if (journeyKind === 'verifier') report.ordinaryToolsFixtureProfile = 'verifier_five_plus_interactive_tools_and_stop_v1';
  if (journeyKind === 'verifier') report.ordinaryChildrenFixtureProfile = INSTALLED_CHILDREN_PROFILE;
  if (journeyKind === 'verifier') report.ordinarySkillsFixtureProfile = INSTALLED_SKILLS_PROFILE;
  if (journeyKind === 'verifier') report.ordinarySourceIncludesFixtureProfile = 'single_builtin_entry_original_capture_v1';
  if (journeyKind === 'permission') {
    delete report.ordinaryGitFixtureProfile;
    Object.assign(report, { permissionFixtureProfile: INSTALLED_PERMISSION_PROFILE,
      scope: 'actual signed Linux default/accept-edits private edit, exact verifier approval, repair, deny/skip, consumed templates, independent Delivery verifier/publication approval and apply; owned HTTPS only, not paid provider, real TTY, precise expiry/claim Stop cuts or complete I1 qualification',
      realTtyQualified: false, approvalExpiryBeforeClaimQualified: false, exactClaimStopCutQualified: false });
  }
  if (journeyKind === 'mcp') {
    delete report.ordinaryGitFixtureProfile;
    Object.assign(report, { mcpFixtureProfile: INSTALLED_MCP_PROFILE,
      scope: 'actual signed Linux isolated Admin discovery, frozen stateless HTTP MCP, JSON/SSE and ping, one permanent claim, private edit and Node verification, exact result review/apply, full-once UNKNOWN and explicit manual abandonment through reconnect and restart; owned public HTTPS only, not authenticated Bearer, stdio, paid provider, precise crash cuts or complete I1',
      authenticatedBearerQualified: false, stdioQualified: false, retryRiskQualified: false, reconcileAdapterQualified: false });
  }
  if (journeyKind === 'mcp-stdio') {
    delete report.ordinaryGitFixtureProfile;
    Object.assign(report, { mcpFixtureProfile: INSTALLED_MCP_STDIO_PROFILE,
      scope: 'actual signed Linux static stdio MCP Admin and independent server/effect claims, ping, descendant join, natural result/exit, deadline/cancel UNKNOWN and manual acknowledgement, private edit and required Node verification, exact result review/apply and reconnect/restart; owned HTTPS model only, not paid provider, retry/reconcile, precise crash cuts, publication-failure cuts or complete I1/I2',
      authenticatedBearerQualified: false, stdioQualified: false, retryRiskQualified: false, reconcileAdapterQualified: false });
  }
  if (journeyKind === 'mcp-recovery') {
    delete report.ordinaryGitFixtureProfile;
    Object.assign(report, { mcpFixtureProfile: INSTALLED_MCP_RECOVERY_PROFILE,
      scope: 'Actual signed Linux full-charge UNKNOWN and independent immutable-target status, unavailable original payload, truthful model continuation, private edit, Node verification and exact review/apply. Covers natural-EOF stdio retry at launch capacity two, real HTTPS UNKNOWN/UNKNOWN/known with one original key and deadline, schema-valid nonmatching status, a signed failed effect caused by an immutable missing prerequisite, owning active status Stop2, bounded malformed status disposal, and strict successor cleanup of that original refused nonce. Prior effect execution, other crash cuts, exhausted user replay, typed retention and complete I1-I4 have separate qualification.',
      originalEffectExecutionQualified: false, originalEffectPayloadRecovered: false, reconcileAdapterQualified: false,
      statusOldNonceSuccessorCleanupQualified: false, typedRetentionQualified: false });
  }
  if (mcpStatusUserReplay) {
    delete report.ordinaryGitFixtureProfile;
    Object.assign(report, { mcpFixtureProfile: INSTALLED_MCP_STATUS_USER_REPLAY_PROFILE,
      scope: 'Actual signed Linux status with eight real automatic unresolved outcomes, all original backoffs, one exhausted user probe and exact authenticated replay after reconnect and restart. Effect Journal and original full charge remain unchanged.',
      actualProviderQualified: false });
  }
  if (options.npmDependencyArchive) report.dependencyFixtureProfile = INSTALLED_DEPENDENCY_PROFILE;
  if (journeyKind === 'builtin-node-probe') Object.assign(report, {
    format: 'cliq-installed-builtin-node-probe-v1', ordinaryGitFixtureProfile: 'signed_node_from_bash_and_readonly_git_v1',
    scope: 'one actual signed Linux ordinary Git Run also executes /usr/bin/node from Bash, edits privately and passes the required Node verifier; owned HTTPS, not full verifier/restart/provider/I1 qualification' });
  if (journeyKind === 'delivery') Object.assign(report, {
    scope: 'actual signed Linux explicit Delivery from verified yolo sources, direct-policy publication, noOp, real verifier merge, cancel and public reconnect/restart; not interactive ask/deny, paid provider, release, reboot or complete I1 qualification',
    interactiveApprovalQualified: false, preciseClaimedCloseCutQualified: false,
  });
  if (options.publicationRetirementDiagnostics) Object.assign(report, {
    // Requested recipe only. The separately retained root-owned filesystem
    // receipt and completed physical lifecycle must establish the real volume.
    storageDelayRequest: { diagnosticOnly: true, kind: 'dm-delay', scope: 'complete-home', readMs: 50, writeMs: 50, flushMs: 50 },
    latePublicationResultQualified: false, preciseInFlightPublicationStopQualified: false,
  });
  if (options.publicationRetirementStop) report.scope =
    'actual signed Linux complete original Delivery core and separate normal-publication first-parent fsync SIGTERM/owner restart; not UNKNOWN cleanup crash, late-result, paid provider, macOS, reboot or complete I1 qualification';
  if (options.publicationRetirementLate) report.scope =
    'actual signed Linux complete Delivery core and original UNKNOWN first-late audit/fresh-nonce recovery on the fixed delayed volume; not late-fsync SIGTERM, paid provider, macOS, reboot or complete I1 qualification';
  if (options.provider) {
    delete report.ordinaryGitFixtureProfile;
    Object.assign(report, { format: 'cliq-installed-provider-journey-v1', profile: 'real_compatible_required_node_result_review_apply_v1',
      scope: 'actual signed Linux real-provider text/tools, required Node verification, result review and explicit exact-result Delivery; not official release, complete provider billing, macOS, reboot or complete I1/I2 qualification',
      officialReleaseQualified: false, ownedHttpsFixtureCreated: false, httpsOwner: 'installed_native_broker',
      providerModel: options.provider.definition.model });
  }
  if (dailyJourney) {
    delete report.ordinaryGitFixtureProfile;
    Object.assign(report, options.provider ? {
      format: 'cliq-installed-provider-daily-journey-v1', profile: 'real_compatible_daily_required_node_result_review_apply_v1',
      scope: 'actual normal signed Linux setup, real-provider model alias enrollment, required Node verification and any natural budgeted repair, complete result review and exact Delivery; not official provider/billing/release, macOS, reboot or complete I1/I2',
    } : { format: 'cliq-installed-daily-journey-v1', profile: 'owned_https_daily_required_repair_review_apply_v1',
      scope: 'actual normal signed Linux setup, model alias enrollment, required Node assertion repair, complete result review and exact Delivery; owned HTTPS only, not paid provider, billing, release, macOS, reboot or complete I1/I2',
    }, { officialReleaseQualified: false, ownedHttpsFixtureCreated: !options.provider, actualProviderQualified: false, actualProviderBillingQualified: false,
      normalCliCommands: [] });
  }
  if (PR532_CPU_DIAGNOSTIC) Object.assign(report, { cpuDiagnosticOnly: true,
    scope: 'Controlled PR532 V8 CPU sample only. Deliberately stops before complete delivery and cannot qualify the preview or a real provider.' });
  const secret = options.provider ? Buffer.from(options.provider.secret) : Buffer.from(randomBytes(32).toString('hex'));
  const password = Buffer.from(randomBytes(32).toString('hex'));
  let scanStage: CredentialSecretScanFailureStage = 'runtime', firstFailureStage: CredentialSecretScanFailureStage | null = null;
  let beforeCorpus: CredentialSecretScanFailureDiagnostic['beforeCorpus'] = null, corpusScanFailureCode: CredentialSecretScanCode | null = null;
  let secretCorpusScanProgress: CredentialSecretCorpusScanProgress | undefined;
  const secretScanLimits = { maxBytes: 512 * 1024 * 1024, maxStreams: 4096 };
  if (options.pr532) secretScanLimits.maxStreams = 8192;
  const scanner = createCredentialSecretScanner([secret, password], secretScanLimits, () => {
    firstFailureStage ??= scanStage;
  });
  const scanBytes = (bytes: Uint8Array) => { const stream = scanner.openStream(); try { stream.scan(bytes); } finally { stream.close(); } };
  const mark = (phase: string) => { report.phase = phase; console.log((dailyJourney ? 'Installed daily journey phase ' : options.provider ? 'Installed provider journey phase ' : 'Installed verifier journey phase ') + phase); };
  const prefix = ['--user', ledger.username, '--', '/usr/bin/env', '-i', 'HOME=' + ledger.home, 'PATH=/usr/bin:/bin', 'LANG=C', 'LC_ALL=C',
    'XDG_RUNTIME_DIR=/run/user/' + ledger.uid, 'DBUS_SESSION_BUS_ADDRESS=unix:path=/run/user/' + ledger.uid + '/bus'];
  const command = (executable: string, args: string[], input?: Buffer, timeout = 30000) => {
    const started = performance.now();
    const result = spawnSync('/usr/sbin/runuser', [...prefix, executable, ...args], { env: environment, cwd: ledger.home,
      timeout, killSignal: 'SIGKILL', maxBuffer: 2 * 1024 * 1024, input });
    assert(Buffer.isBuffer(result.stdout) && Buffer.isBuffer(result.stderr));
    scanBytes(result.stdout); scanBytes(result.stderr);
    const failure = fixtureCommandJoinDiagnostic(result, timeout, started);
    if (failure) report.commandJoinFailure ??= failure;
    if (executable === process.execPath && args.length === 4 && args[0] === recipe.installerEntry) {
      try {
        for (const diagnostic of decodeInstalledInstallerDiagnostics(result.stderr))
          console.log(encodeInstalledInstallerDiagnostic(diagnostic));
      } catch { /* Sanitized fixed counters cannot replace the original command result. */ }
    }
    assert.equal(result.error, undefined, 'actual fixture command must join'); assert.equal(result.signal, null);
    return { status: result.status, stdout: result.stdout.toString('utf8'), stderr: result.stderr.toString('utf8') };
  };
  const responseValue = (stdout: string, field: string) => {
    const value = parseJsonStrict(stdout.trim()) as Record<string, unknown>;
    assert.deepEqual(Object.keys(value).sort(), ['schemaVersion', field].sort()); assert.equal(value.schemaVersion, 1);
    assert.equal(stdout, canonicalJsonBytes(value).toString('utf8') + '\n'); return value[field];
  };
  const success = (result: ReturnType<typeof command>, field: string) => {
    assert.equal(result.status, 0, 'same-user installed command refused');
    return responseValue(result.stdout, field);
  };
  const delayedBootstrap = options.publicationRetirementDiagnostics === true;
  const joinedFixtureCommand = async (args: readonly string[], deadlineMs: 60_000 | 90_000 | 180_000, options: {
    input?: Buffer; installerDiagnostics?: (rows: readonly InstalledInstallerDiagnostic[]) => void;
  } = {}) => {
    const fixtureScope = delayedBootstrap && deadlineMs === 180_000 ? 'installed_delayed_bootstrap' as const : undefined;
    try {
      return await runInstalledDailyCommand({ executable: '/usr/sbin/runuser',
        args: [...prefix, ...args], env: environment, cwd: ledger.home, deadlineMs, scanner, fixtureScope, ...options });
    } catch (error) {
      if (error instanceof InstalledDailyCommandError) {
        const { reason, elapsedMs, code, signal } = error.diagnostic;
        const errorKind = reason === 'deadline' ? 'timeout' : reason === 'spawn' ? 'spawn' : signal ? 'signal' : undefined;
        if (errorKind) report.commandJoinFailure ??= { diagnosticOnly: true, errorKind, originalDeadlineMs: deadlineMs,
          elapsedMs, exitCode: code, signal: signal === null || signal === 'SIGTERM' || signal === 'SIGKILL' ? signal : 'other' };
      }
      throw error;
    }
  };
  const registerEndpoint = async (input: Buffer) => {
    const result = await joinedFixtureCommand([path.join(recipe.stateRoot, 'runtime/bootstrap'), '--bootstrap-endpoint'],
      delayedBootstrap ? 180_000 : 90_000, { input });
    try {
      assert.equal(decodeEndpointAuthorityOperation(responseValue(result.stdout.toString('utf8'), 'operation')).disposition, 'registered');
    } finally { result.stdout.fill(0); result.stderr.fill(0); }
  };
  const dailyAlias = options.provider ? 'deepseek' : 'owned-daily';
  const dailyCommand = async (argv: readonly string[], timeout = 30_000, input?: Buffer) => {
    assert(dailyJourney && [30_000, 60_000, 90_000].includes(timeout) && ['setup', 'models', 'run', 'result', 'apply'].includes(argv[0]!));
    const fullApply = pr532 !== undefined && argv[0] === 'apply';
    if (fullApply) timeout = 330_000;
    let result: Awaited<ReturnType<typeof runInstalledDailyCommand>>;
    try {
      result = await runInstalledDailyCommand({ executable: '/usr/sbin/runuser',
        args: [...prefix, path.join(recipe.packageRoot, 'supervisor'), ...argv], env: environment, cwd: ledger.home,
        ...(input === undefined ? {} : { input }), deadlineMs: timeout, scanner,
        ...(fullApply ? { fixtureScope: 'installed_apply' as const } : {}) });
    } catch (error) {
      if (error instanceof InstalledDailyCommandError) report.normalCliCommandFailure ??= { command: argv[0],
        ...error.diagnostic, launcherAndPipesJoined: error.launcherAndPipesJoined, descendantRetirement: error.descendantRetirement };
      throw error;
    }
    report.normalCliCommands.push({ command: argv[0], elapsedMs: result.elapsedMs, processAndPipesJoined: true,
      completeInputWriteJoined: true, stdoutBytes: result.stdout.length, stderrBytes: result.stderr.length });
    return { stdout: result.stdout };
  };
  let requestOrdinal = 0;
  const nextId = () => '019a0013-0000-7000-8000-' + String(++requestOrdinal).padStart(12, '0');
  const request = <T extends Record<string, unknown>>(core: T): T & { requestDigest: string } => ({ ...core, requestDigest: canonicalSha256(core) });
  const recordRefusal = (response: Response, method: string) => {
    if (!response.ok) report.lastRefusal = { method,
      code: ['INVALID_REQUEST', 'INTERNAL', 'AUTHORIZATION_REQUIRED', 'UNSUPPORTED_EXECUTION_IDENTITY', 'ARTIFACT_MISMATCH',
        'UNSUPPORTED_PLATFORM', 'REVISION_CONFLICT', 'BUDGET_EXHAUSTED', 'RATE_LIMITED'].includes(response.error?.code as string)
        ? response.error!.code : 'unclassified' };
  };
  const accepted = (response: Response, method: string) => {
    recordRefusal(response, method);
    assert.equal(response.protocolVersion, 1); assert.equal(response.ok, true, 'actual installed method must be accepted: ' + method);
    assert(response.result && response.result.method === method); return response.result;
  };
  const persistentClient = async () => {
    const client = await openInstalledClientConsumer({ executable: '/usr/sbin/runuser',
      args: [...prefix, process.execPath, '--disable-warning=ExperimentalWarning', installedClientDriver, filename,
        ...(options.provider || dailyJourney ? ['--schema3'] : [])], cwd: ledger.home, env: environment,
      ...(options.provider || dailyJourney ? { headlessSchemaVersion: 3 as const } : {}),
      openScan: () => scanner.openStream(), onJoined: () => { report.originalPublicClientJoined = true; } });
    assert(Array.isArray(client.hello.enabledFeatureIds) && client.hello.enabledFeatureIds.includes('artifact.get'));
    if (mcpJourney) for (const method of ['mcp.register', 'mcp.list'])
      assert(client.hello.enabledFeatureIds.includes(method), 'the actual authenticated Hello did not enable the complete MCP recipe');
    return client;
  };
  const withRetainedUnitHistory = async (units: readonly [string, string], body: (assertRetained: () => void) => Promise<void>): Promise<void> => {
    assert.equal(units.length, 2);
    const observers: Record<string, unknown>[] = report.unitExitHistoryObservers ??= [];
    assert(observers.length < 8, 'unit-history observations exceed their fixed diagnostic bound');
    const diagnostic: Record<string, unknown> = { diagnosticOnly: true, ordinal: observers.length + 1,
      phaseWhenStarted: report.phase, fixedInputDeadlineMs: 10000, retainedFrameObserved: false,
      exitObservedBeforeRelease: false, releaseInputRefused: false, processAndPipesJoined: false, qualified: false };
    observers.push(diagnostic);
    report.unitExitHistoryObserverJoined = false;
    const outScan = scanner.openStream();
    let errorScan: ReturnType<typeof scanner.openStream>;
    try { errorScan = scanner.openStream(); } catch (error) { outScan.close(); throw error; }
    let child: ChildProcessWithoutNullStreams;
    try {
      child = spawn('/usr/sbin/runuser', [...prefix, recipe.observer, 'retain-systemd', ...units],
        { env: environment, cwd: ledger.home, stdio: ['pipe', 'pipe', 'pipe'] });
    } catch (error) { outScan.close(); errorScan.close(); throw error; }
    const retained = 'systemd_units_retained\n', released = `${retained}systemd_units_released\n`;
    let output = '', bytes = 0, errorBytes = 0, errorText = '', observationError: unknown, releasing = false;
    let readyResolve!: () => void, readyReject!: (error: unknown) => void;
    const ready = new Promise<void>((resolve, reject) => { readyResolve = resolve; readyReject = reject; });
    const refuse = (error: unknown) => { observationError ??= error; readyReject(error); };
    child.stdout.on('data', (chunk: Buffer) => {
      try {
        outScan.scan(chunk); bytes += chunk.length; assert(bytes <= 1024, 'unit-history observer output exceeded its bound');
        output += chunk.toString('utf8');
        assert(released.startsWith(output), 'unit-history observer emitted an invalid fixed frame');
        assert(releasing || output.length <= retained.length, 'unit-history observer released before exit observation');
        if (output === retained) { diagnostic.retainedFrameObserved = true; readyResolve(); }
      } catch (error) { refuse(error); }
    });
    child.stderr.on('data', (chunk: Buffer) => {
      try {
        errorScan.scan(chunk); errorBytes += chunk.length; assert(errorBytes <= 1024, 'unit-history observer errors exceeded their bound');
        // Retain only this fixed source-owned classification, never stderr.
        errorText += chunk.toString('utf8');
        if (errorText.includes('secret-service-probe: phase=observer-systemd-release-input errorDomain='))
          diagnostic.releaseInputRefused = true;
      }
      catch (error) { refuse(error); }
    });
    child.stdin.on('error', refuse); child.stdout.on('error', refuse); child.stderr.on('error', refuse);
    const closed = new Promise<{ code: number | null; signal: NodeJS.Signals | null }>(resolve => {
      child.once('error', refuse);
      child.once('close', (code, signal) => {
        outScan.close(); errorScan.close();
        diagnostic.exitCode = code;
        diagnostic.signal = signal === null || signal === 'SIGTERM' || signal === 'SIGKILL' ? signal : 'other';
        diagnostic.exitObservedBeforeRelease = !releasing;
        diagnostic.processAndPipesJoined = true;
        if (!releasing) refuse(new Error('unit-history observer exited before release'));
        resolve({ code, signal });
      });
    });
    const failures: unknown[] = [];
    try {
      await bounded(Promise.race([ready, closed.then(() => { throw new Error('unit-history observer closed before readiness'); })]),
        10000, 'unit-history observer did not retain the actual units');
      await body(() => {
        assert.equal(observationError, undefined, 'original unit-history observer must remain healthy before stop');
        assert.equal(child.exitCode, null); assert.equal(child.signalCode, null);
        assert.equal(output, retained); assert.equal(errorBytes, 0);
      });
    } catch (error) { failures.push(error); }
    finally {
      releasing = true;
      try {
        child.stdin.end('R');
        const exit = await bounded(closed, 10000, 'unit-history observer did not release and join');
        assert.equal(exit.signal, null); assert.equal(exit.code, 0); assert.equal(observationError, undefined);
        assert.equal(output, released); assert.equal(errorBytes, 0);
        diagnostic.qualified = true;
      } catch (error) { failures.push(error); }
      report.unitExitHistoryObserverJoined = observers.every(observation => observation.qualified === true);
      errorText = '';
    }
    if (failures.length) throw new AggregateError(failures, 'actual unit exit history was not retained and joined');
  };

  const show = (unit: string): Record<string, string> => {
    const result = command('/usr/bin/systemctl', ['--user', 'show', unit,
      '--property=Id,ActiveState,SubState,MainPID,ExecMainPID,InvocationID,ControlGroup,Type,Delegate,KillMode,Result,ExecMainCode,ExecMainStatus,TimeoutStopUSec', '--no-pager']);
    assert.equal(result.status, 0);
    return Object.fromEntries(result.stdout.trim().split('\n').map(line => { const at = line.indexOf('='); assert(at > 0); return [line.slice(0, at), line.slice(at + 1)]; }));
  };
  const processStart = async (pid: number) => {
    assert(Number.isSafeInteger(pid) && pid > 0);
    const text = await readFile('/proc/' + pid + '/stat', 'utf8'); assert(text.length <= 8192 && text.startsWith(pid + ' ('));
    const fields = text.slice(text.lastIndexOf(')') + 2).trim().split(/\s+/u); assert(!['Z', 'X', 'x'].includes(fields[0]!));
    assert.match(fields[19]!, /^[1-9][0-9]*$/u); return fields[19]!;
  };
  const assertVerifierProcessesAbsent = async (retirement: InstalledDeliveryVerifierRetirementIdentity) => {
    assert.equal(retirement.processes.length, 3);
    assert.deepEqual(retirement.processes.map(process => process.role), ['namespace_init', 'monitor', 'subreaper']);
    if ('kind' in retirement) {
      assert.equal(retirement.kind, 'unknown_parent_domain'); assert.equal(retirement.childIdentityRecorded, false);
    }
    for (const identity of retirement.processes) {
      // A retained native death object does not itself observe /proc.
      // Independently reject this exact process lifetime if still live.
      try { assert.notEqual(await processStart(identity.pid), identity.startTicks); }
      catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
    }
  };
  const fixtureProcess = async (pid: number, uid: number, parent?: number) => {
    const original = await processStart(pid), text = await readFile('/proc/' + pid + '/status', 'utf8'); assert(text.length <= 65536);
    const actualUid = text.match(/^Uid:\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)$/mu), actualParent = text.match(/^PPid:\s+(\d+)$/mu);
    assert(actualUid && actualUid.slice(1).every(value => Number(value) === uid));
    if (parent !== undefined) assert(actualParent && Number(actualParent[1]) === parent);
    assert.equal(await processStart(pid), original); return original;
  };
  const readCas = async (ref: string): Promise<Buffer> => {
    assert.match(ref, /^[0-9a-f]{64}$/u);
    const name = path.join(recipe.stateRoot, 'cas', ref), held = await open(name, constants.O_RDONLY | constants.O_NOFOLLOW);
    try {
      const before = await held.stat({ bigint: true }); assert(before.isFile() && before.uid === BigInt(ledger.uid) &&
        before.nlink === 1n && (before.mode & 0o7777n) === 0o400n && before.size <= 1048576n);
      const bytes = await held.readFile(), after = await held.stat({ bigint: true }), named = await lstat(name, { bigint: true });
      for (const field of imageFields) { assert.equal(after[field], before[field]); assert.equal(named[field], before[field]); }
      assert.equal(sha256Bytes(bytes), ref); scanBytes(bytes); return bytes;
    } finally { await held.close(); }
  };
  const observeSecretService = () => {
    const result = command(recipe.observer, ['list']); assert.equal(result.status, 0);
    const value = parseJsonStrict(result.stdout.trim()) as Record<string, any>;
    assert.equal(value.serviceUid, ledger.uid); assert.equal(value.connectionClosed, true); assert(Array.isArray(value.items)); return value;
  };
  let server: Server | undefined, registryServer: Server | undefined, daemon: ChildProcess | undefined, daemonExit: Promise<void> | undefined;
  const registrySockets: Promise<void>[] = [];
  const repository = fileURLToPath(new URL('../../..', import.meta.url));
  const readGitBlob = (commit: string, name: string) => {
    const result = spawnSync('/usr/bin/git', ['show', `${commit}:${name}`], { cwd: repository, env: environment,
      timeout: 10_000, maxBuffer: 1_048_576 });
    assert.equal(result.status, 0); return result.stdout;
  };
  const dependencyResponder = createInstalledDependencyResponder({ model, readCas,
    async readCut(runId) { assert(inspectionClient); return accepted(await inspectionClient.send({ protocolVersion: 1, method: 'run.get', runId }), 'run.get'); } });
  const dependencyArchive = options.npmDependencyArchive ? installedDependencyPackage() : undefined;
  let registryOrigin: string | undefined, registryGets = 0;
  let expectedToolNames: readonly string[] | undefined;
  const permissionResponder = createInstalledPermissionResponder(model, () => { assert(expectedToolNames); return expectedToolNames; });
  const mcpHandler = createInstalledMcpHttpHandler(scanBytes);
  const mcpModelResponder = createInstalledMcpModelResponder(model, () => { assert(expectedToolNames); return expectedToolNames; });
  const mcpStdioModelResponder = createInstalledMcpStdioModelResponder(model, () => { assert(expectedToolNames); return expectedToolNames; });
  const mcpRecoveryModelResponder = createInstalledMcpRecoveryModelResponder(model, () => { assert(expectedToolNames); return expectedToolNames; });
  const mcpRecoveryHttpResponder = createInstalledMcpRetryHttpHandler(scanBytes);
  const mcpRecoveryHttpEndpointId = 'installed-mcp-recovery-http-three-attempts';
  const mcpEndpointIds = new Map<InstalledMcpCase, string>();
  let daemonPid: number | undefined, daemonStart: string | undefined;
  let services: { supervisorUnit: string; keeperUnit: string } | undefined;
  let serverAuthenticationBinding: Readonly<{ pid: number; processStartToken: string; invocationId: string; windowOpenedAt: number }> | undefined;
  let serverAuthenticationFailure = false;
  let storeFailureBinding: typeof serverAuthenticationBinding;
  type BindingFailureStage = 'owner_history' | `owner_history_${InstalledOwnerHistoryReadStage}` | 'owner_cardinality' | 'owner_state' | 'owner_bundle' |
    'owner_process' | 'process_start' | 'unit_recheck';
  let storeBindingFailureStage: BindingFailureStage | undefined;
  let client: Awaited<ReturnType<typeof persistentClient>> | undefined, inspectionClient: Awaited<ReturnType<typeof persistentClient>> | undefined;
  const childResponder = createInstalledChildrenResponder({ model, before: beforeText, after: 'after the ordinary child patch\n',
    expectedParentTools() { assert(expectedToolNames); return expectedToolNames; }, readCas,
    async readCut(runId) { assert(inspectionClient); return accepted(await inspectionClient.send({ protocolVersion: 1, method: 'run.get', runId }), 'run.get'); },
    async observeWorker(runId) {
      assert(inspectionClient);
      const cut = accepted(await inspectionClient.send({ protocolVersion: 1, method: 'run.get', runId }), 'run.get'), run = cut.snapshot.run;
      const status = accepted(await inspectionClient.send({ protocolVersion: 1, method: 'supervisor.status' }), 'supervisor.status');
      assert(run.activeWorkerLaunchId);
      const observed = inspectInstalledWorkerIdentity(recipe.stateRoot, { uid: ledger.uid, runId,
        launchId: run.activeWorkerLaunchId, leaseEpoch: run.leaseEpoch, runRevision: run.revision,
        supervisorInstanceId: status.supervisorInstanceId, deadlineAt: run.deadlineAt });
      assert.equal('linux-proc-start-ticks:' + await fixtureProcess(observed.pid, ledger.uid), observed.processStartToken);
      return observed;
    } });
  let primary: unknown, responderFailure = false, acceptedTcp = 0, acceptedTls = 0, postCount = 0;
  const responderErrors: unknown[] = [];
  const noteResponderFailure = (error: unknown) => {
    responderFailure = true;
    if (!responderErrors.length) responderErrors.push(error);
  };
  const sockets: Promise<void>[] = [];
  const activeCases = new Map<SourceCaseKind, { runId: string; posts: number; identities: InstalledWorkerIdentityInspection[];
    initialScriptLease?: ReturnType<typeof inspectInstalledWorkerLease>; initialScriptWorker?: string; finalModelResponseSent?: () => void }>();
  const completed: Array<{ kind: CaseKind; cut: Record<string, any>; sessionCut: Record<string, any>; submit: Record<string, unknown>;
    admission: Response; resultQueries: Response[]; files: readonly { path: string; before: string; after: string }[];
    workspace: string; sourceIdentity: Map<string, Record<string, string>>; expectedGit?: true;
    gitFiles?: ReadonlyMap<string, Readonly<{ bytes: Buffer; identity: Record<string, string> }>> }> = [];
  const send = async (body: Record<string, unknown>, method: string, timeout = 5000) => {
    assert(client); return accepted(await client.send(body, timeout), method);
  };
  // Retained comparison bytes only: every fresh/restarted client must still
  // download the complete object again. Never use this map as an I/O shortcut.
  const originalPublicResultBytes = new Map<string, Buffer>();
  let ordinaryChildDownloadStage = false, ordinaryChildPublicDownloads = 0;
  let dependencyDownloadStage = false, dependencyPublicDownloads = 0;
  const readPublicArtifact = async (ref: string, expectedDescriptor?: ArtifactDescriptorV1): Promise<Buffer> => {
    assert(client); assert.match(ref, /^[a-f0-9]{64}$/u);
    let artifact: ArtifactDescriptorV1 | undefined, bytes: Buffer | undefined;
    let offset = 0, pages = 0;
    for (;;) {
      assert(++pages <= 18, 'bounded public result download must make progress');
      // Force a real non-EOF first page even for these small typed artifacts;
      // subsequent 4 MiB requests exercise the unchanged short-response cap.
      const length = offset === 0 ? 17 : 4 * 1024 * 1024;
      const response = await client.send({ protocolVersion: 1, method: 'artifact.get', digest: ref, offset, length });
      assert(canonicalJsonBytes(response).length < 1_048_576);
      const result = accepted(response, 'artifact.get');
      artifact ??= result.artifact;
      assert(artifact && artifact.schemaVersion === 1 && artifact.ref === ref && artifact.digest === ref &&
        typeof artifact.mediaType === 'string' && artifact.mediaType.length > 0 && Buffer.byteLength(artifact.mediaType) <= 128 && Number.isSafeInteger(artifact.sizeBytes) &&
        artifact.sizeBytes >= 0 && artifact.sizeBytes <= 1_048_576);
      if (expectedDescriptor) assert.equal(canonicalSha256(artifact), canonicalSha256(expectedDescriptor));
      bytes ??= Buffer.alloc(artifact.sizeBytes);
      assert.equal(typeof result.bytesBase64, 'string'); assert(result.bytesBase64.length <= 87_384);
      const chunk = Buffer.from(result.bytesBase64, 'base64');
      assert.equal(chunk.toString('base64'), result.bytesBase64, 'artifact bytes must use canonical base64');
      assert(chunk.length <= Math.min(length, 65_536, artifact.sizeBytes - offset));
      const nextOffset = offset + chunk.length, eof = nextOffset === artifact.sizeBytes;
      assert.equal(canonicalSha256(response), canonicalSha256({ protocolVersion: 1, ok: true, result: {
        method: 'artifact.get', artifact, offset, bytesBase64: result.bytesBase64, nextOffset, eof } }));
      chunk.copy(bytes, offset); offset = nextOffset;
      if (eof) break;
      assert(chunk.length > 0, 'a non-EOF artifact page must advance the exact offset');
    }
    assert(artifact && bytes); assert.equal(offset, artifact.sizeBytes); if (expectedDescriptor) assert(pages >= 2);
    assert.equal(sha256Bytes(bytes), ref); scanBytes(bytes); return bytes;
  };
  const downloadArtifact = async (artifact: ArtifactDescriptorV1, expected: Buffer): Promise<Buffer> => {
    assert.match(artifact.ref, /^[a-f0-9]{64}$/u); assert.equal(artifact.digest, artifact.ref);
    assert.equal(artifact.schemaVersion, 1); assert.equal(artifact.mediaType, 'application/json');
    assert.equal(artifact.sizeBytes, expected.length); assert(expected.length > 0 && expected.length <= 1_048_576);
    const bytes = await readPublicArtifact(artifact.ref, artifact); assert(bytes.equals(expected));
    if (ordinaryChildDownloadStage) assert(++ordinaryChildPublicDownloads <= 4, 'the two successful child/parent Runs each download their complete result and diff');
    if (dependencyDownloadStage) assert(++dependencyPublicDownloads <= 10, 'three locked roots, one child and one Delivery each download their complete original result and diff');
    const original = originalPublicResultBytes.get(artifact.ref);
    if (original) assert(bytes.equals(original), 'reconnect/restart must preserve the exact original downloaded bytes');
    else { originalPublicResultBytes.set(artifact.ref, Buffer.from(bytes)); assert(originalPublicResultBytes.size <=
      (journeyKind === 'verifier' ? dependencyDownloadStage ? 25 : ordinaryChildDownloadStage ? 15 : 12 : 10)); }
    return bytes;
  };
  const resultQueries = async (cut: Record<string, any>): Promise<Response[]> => {
    const run = cut.snapshot.run; assert(client);
    const expectedResultBytes = run.resultRef ? await readCas(run.resultRef) : undefined;
    const expectedResult = expectedResultBytes
      ? decodeRunResult(parseJsonStrict(new TextDecoder('utf-8', { fatal: true }).decode(expectedResultBytes))) : undefined;
    if (expectedResult) { assert.equal(expectedResult.runId, run.id); assert(canonicalJsonBytes(expectedResult).equals(expectedResultBytes!)); }
    const replies: Response[] = [];
    for (const method of ['run.result', 'run.diff']) {
      const response = await client.send({ protocolVersion: 1, method, runId: run.id }); replies.push(response);
      if (!run.resultRef) {
        assert.equal(canonicalSha256(response), canonicalSha256({ protocolVersion: 1, ok: false, method, error: {
          schemaVersion: 1, code: 'RESULT_UNAVAILABLE', messageCode: 'run.result_unavailable', retryable: false,
          runId: run.id, status: run.status, terminalDetailRef: run.terminalDetailRef } }));
      } else {
        assert(expectedResult && expectedResultBytes); const result = expectedResult;
        const ref = method === 'run.result' ? run.resultRef : result.diffRef;
        const expected = method === 'run.result' ? expectedResultBytes : await readCas(ref);
        const descriptor: ArtifactDescriptorV1 = { schemaVersion: 1, ref, digest: ref, sizeBytes: expected.length, mediaType: 'application/json' };
        assert.equal(canonicalSha256(response), canonicalSha256({ protocolVersion: 1, ok: true, result: method === 'run.result'
          ? { method, runId: run.id, result: descriptor, verificationClosureRef: result.verificationClosureRef }
          : { method, runId: run.id, diff: descriptor } }));
        const downloaded = await downloadArtifact(descriptor, expected);
        const value = parseJsonStrict(new TextDecoder('utf-8', { fatal: true }).decode(downloaded));
        assert(canonicalJsonBytes(value).equals(downloaded));
        if (method === 'run.result') assert.deepEqual(decodeRunResult(value), result);
        else {
          const diff = decodeWorkspaceDiff(value);
          assert.equal(diff.baseSourceRef, result.baseSourceRef); assert.equal(diff.resultSourceRef, result.resultSourceRef);
          assert.deepEqual(diff, decodeWorkspaceDiff(parseJsonStrict(new TextDecoder('utf-8', { fatal: true }).decode(expected))));
        }
      }
    }
    assert.deepEqual(await send({ protocolVersion: 1, method: 'run.get', runId: run.id }, 'run.get'), cut,
      'public artifact reads must not append a Journal, execute a tool or change the terminal Run');
    return replies;
  };
  const selectedSupervisor = async (unit: string, shown: Record<string, string>, image: string, by: number, previousSocket?: BigIntStats) => {
    const pid = Number(shown.MainPID), start = await fixtureProcess(pid, ledger.uid);
    for (;;) {
      assert(Date.now() < by, 'installed image handoff exceeded the original 30-second restart budget');
      assert.equal(await fixtureProcess(pid, ledger.uid), start);
      const actual = await readlink('/proc/' + pid + '/exe');
      if (actual === image) break;
      assert.equal(actual, path.join(recipe.stateRoot, 'runtime/bootstrap')); await delay(50);
    }
    const actual = await stat('/proc/' + pid + '/exe', { bigint: true }), named = await lstat(image, { bigint: true });
    for (const field of imageFields) assert.equal(actual[field], named[field]);
    for (;;) {
      if (Date.now() >= by) {
        // Read only after the original deadline has already failed. These
        // process-wide counters distinguish work from an idle startup; they
        // cannot establish a StateOwner, readiness, shutdown or recovery.
        report.restartReadinessDiagnostic = { diagnosticOnly: true, kind: 'unavailable' };
        let stage = 'original_process';
        try {
          assert.equal(await fixtureProcess(pid, ledger.uid), start);
          stage = 'process_counters';
          const counters = decodeEnrollProcessCounters(pid, await readFile(`/proc/${pid}/stat`, 'utf8'), await readFile(`/proc/${pid}/io`, 'utf8'));
          assert.equal(counters.startTicks, start);
          stage = 'original_image';
          const current = await stat(`/proc/${pid}/exe`, { bigint: true });
          for (const field of imageFields) assert.equal(current[field], actual[field]);
          stage = 'original_unit';
          const confirmed = show(unit);
          for (const field of ['MainPID', 'ExecMainPID', 'InvocationID', 'ActiveState']) assert.equal(confirmed[field], shown[field]);
          assert.equal(await fixtureProcess(pid, ledger.uid), start);
          report.restartReadinessDiagnostic = { diagnosticOnly: true, kind: 'observed',
            source: 'actual_successor_proc_after_failed_readiness_deadline', deadlineMs: 30000,
            preexistingProcessStartAndNamedImageBound: true, originalInvocationBound: true, counters };
        } catch (error) {
          const code = error instanceof Error ? Object.getOwnPropertyDescriptor(error, 'code')?.value : undefined;
          report.restartReadinessDiagnostic = { diagnosticOnly: true, kind: 'unavailable', stage,
            code: ['ENOENT', 'EACCES', 'EPERM', 'ERR_ASSERTION'].includes(code) ? code : 'unclassified' };
        }
        let log: SpawnSyncReturns<Buffer> | undefined;
        report.restartStartupDiagnostic = { diagnosticOnly: true, kind: 'unavailable' };
        try {
          const until = Date.now(), logBy = until + 5000;
          log = spawnSync('/usr/bin/journalctl', ['--no-pager', '--all', '--output=json', '--lines=80', '--boot=0',
            `--until=@${Math.floor(until / 1000)}.${String(until % 1000).padStart(3, '0')}`,
            `_UID=${ledger.uid}`, `_PID=${pid}`, '_TRANSPORT=stdout', `_SYSTEMD_INVOCATION_ID=${shown.InvocationID}`],
          { env: environment, timeout: 5000, killSignal: 'SIGKILL', maxBuffer: 256 * 1024 });
          assert(Buffer.isBuffer(log.stdout) && Buffer.isBuffer(log.stderr)); scanBytes(log.stdout); scanBytes(log.stderr);
          assert.equal(log.error, undefined); assert.equal(log.signal, null); assert.equal(log.status, 0);
          const summary = readInstalledStartupFailureJournal(new TextDecoder('utf-8', { fatal: true }).decode(log.stdout),
            { uid: ledger.uid, pid, invocationId: shown.InvocationID! });
          assert(Date.now() < logBy);
          report.restartStartupDiagnostic = { diagnosticOnly: true, kind: 'observed',
            source: 'original_successor_invocation_after_failed_readiness_deadline', ...summary };
        } catch { /* Optional diagnosis cannot replace the original failed readiness bound. */ }
        finally { log?.stdout?.fill(0); log?.stderr?.fill(0); }
        assert.fail('public control readiness exceeded the original restart budget');
      }
      try {
        const socket = await lstat(path.join(recipe.stateRoot, 'runtime/control-v1.sock'), { bigint: true });
        assert(socket.isSocket() && socket.uid === BigInt(ledger.uid));
        // A crashed owner leaves a named socket behind. Replacement only
        // ends this negative wait; the original single native authentication
        // must still prove the actual successor and its application channel.
        if (!previousSocket || isReplacementControlSocketHint(previousSocket, socket)) break;
      } catch (error) { assert.equal((error as NodeJS.ErrnoException).code, 'ENOENT'); }
      await delay(50);
    }
    const confirmed = show(unit); for (const field of ['MainPID', 'ExecMainPID', 'InvocationID', 'ActiveState']) assert.equal(confirmed[field], shown[field]);
    assert.equal(await fixtureProcess(pid, ledger.uid), start); assert.equal(await readlink('/proc/' + pid + '/exe'), image);
    return start;
  };
  const waitForSuccessorOwnerHistory = async (by: number) => {
    for (;;) {
      const history = (await waitForInstalledOwnerHistory(recipe.stateRoot, by)).owners;
      // The old socket can survive SIGKILL. Image/socket presence alone does
      // not prove the third owner's original StateOwner transaction committed.
      assert(history.length === 2 || history.length === 3, 'successor history changed its original owner count');
      if (history.length === 3) return history;
      await delay(20);
    }
  };

  try {
    mark(options.provider ? 'real_provider_and_signed_guest_package' : 'owned_https_and_signed_guest_package');
    await mkdir(recipe.buildFixture, { mode: 0o755 });
    let ownedModelFixture: InstalledModelPackageFixture | undefined;
    if (!options.provider) {
    const keyPath = path.join(recipe.buildFixture, 'owned-https-key.pem'), certPath = path.join(recipe.buildFixture, 'owned-https-cert.pem');
    const certificate = spawnSync('/usr/bin/openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', keyPath, '-out', certPath,
      '-days', '2', '-subj', '/CN=installed-verifier-fixture.invalid', '-addext', 'subjectAltName=IP:127.0.0.1,DNS:installed-verifier-fixture.invalid'],
    { env: environment, timeout: 10000, maxBuffer: 65536 });
    assert.equal(certificate.error, undefined); assert.equal(certificate.signal, null); assert.equal(certificate.status, 0);
    const key = await readFile(keyPath), cert = await readFile(certPath);
    server = createServer({ key, cert, minVersion: 'TLSv1.3', maxVersion: 'TLSv1.3', maxHeaderSize: 65536 }, async (incoming, outgoing) => {
      try {
        if (journeyKind === 'mcp' && await mcpHandler.handle(incoming, outgoing)) return;
        if (mcpRecoveryJourney && await mcpRecoveryHttpResponder.handle(incoming, outgoing)) return;
        assert.equal(incoming.method, 'POST'); assert.equal(incoming.url, '/v1/chat/completions');
        assert.equal(incoming.headers.authorization, 'Bearer ' + secret.toString('utf8'));
        assert.equal(incoming.headers['content-type'], 'application/json');
        const chunks: Buffer[] = []; let size = 0;
        for await (const value of incoming) { size += value.length; assert(size <= 1048576); chunks.push(Buffer.from(value)); }
        const bytes = Buffer.concat(chunks); scanBytes(bytes); assert.equal(Number(incoming.headers['content-length']), bytes.length);
        const body = parseJsonStrict(bytes.toString('utf8')) as Record<string, any>;
        assert.equal(body.model, model); assert.equal(body.stream, false); assert.equal(body.max_tokens, pr532 ? 8192 : 4096);
        assert(expectedToolNames, 'the exact signed tool manifest must precede any provider request');
        if (pr532) {
          assert.deepEqual(body.tools.map((entry: any) => entry.function.name), expectedToolNames);
          const ordinal = ++postCount;
          assert(ordinal <= 7);
          const edit = ordinal === 4 || ordinal === 6;
          if (ordinal >= 2 && ordinal <= 6) assert(body.messages.some((entry: any) => typeof entry.content === 'string' &&
            entry.content.includes('Verifier "node-tests" failed an assertion (exit 1)') &&
            entry.content.includes(JSON.stringify(PR532_CHECK)) && entry.content.includes('"lines":[')),
          'the model request must carry the original check failure locations');
          if (ordinal >= 5) {
            const failures = body.messages.filter((entry: any) => entry.role === 'tool' &&
              entry.tool_call_id === 'pr532-preview-rejected-edit');
            assert.equal(failures.length, 1);
            assert.equal(failures[0].content, JSON.stringify({ code: 'TOOL_EXECUTION_FAILED' }));
          }
          if (ordinal >= 6) report.pr532ControlledBash = Array.from({ length: 13 }, (_, index) => {
            const results = body.messages.filter((entry: any) => entry.role === 'tool' &&
              entry.tool_call_id === `pr532-preview-bash-${index}`);
            assert.equal(results.length, 1);
            const result = parseJsonStrict(results[0].content) as Record<string, any>;
            assert.equal(result.tool, 'bash'); assert.equal(result.terminationReason, 'exit'); assert.equal(result.exitCode, 0);
            assert.equal(result.stdout.text, 'CLIQ_PR532_NODE_WRITE_OK\n');
            assert(Number.isSafeInteger(result.durationMs) && result.durationMs >= 0);
            return { callId: `pr532-preview-bash-${index}`, durationMs: result.durationMs, exitCode: 0 };
          });
          const calls: Record<string, unknown>[] = [];
          if (ordinal === 2 || ordinal === 3) {
            calls.push(...Array.from({ length: 8 }, (_, index) => ({ id: `pr532-preview-read-${ordinal}-${index}`,
              type: 'function', function: { name: 'read', arguments: JSON.stringify({ path: index % 2 ? PR532_CHECK : PR532_FILE }) } })));
          }
          if (ordinal === 5) {
            calls.push(...[PR532_FILE, PR532_CHECK].map((file, index) => ({
              id: `pr532-preview-after-edit-read-${index}`, type: 'function',
              function: { name: 'read', arguments: JSON.stringify({ path: file }) } })));
            // Keep all original reads/edits and replay the thirteen Bash
            // retirements observed in the stalled real task. The first actual
            // Node writes new bytes; its successor must observe and remove
            // them after the original Checkpoint/worker retirement. All thirteen
            // invocations still independently succeed and join.
            calls.push(...Array.from({ length: 13 }, (_, index) => {
              const program = ['const fs = require("node:fs");', 'const assert = require("node:assert/strict");',
                `const filename = ${JSON.stringify(PR532_FILE)};`, 'const bytes = fs.readFileSync(filename);',
                'const marker = Buffer.from("\\n// CLIQ_PR532_BASH_STATE_V1\\n");',
                index === 0 ? 'assert(!bytes.includes(marker)); fs.writeFileSync(filename, Buffer.concat([bytes, marker]));'
                  : index === 1 ? 'assert(bytes.subarray(-marker.length).equals(marker)); fs.writeFileSync(filename, bytes.subarray(0, -marker.length));'
                    : 'fs.writeFileSync(filename, bytes);',
                'process.stdout.write("CLIQ_PR532_NODE_WRITE_OK\\n");'].join(' ');
              const command = (index === 0 ? `set -eu\n${installedShellUtilitiesProbe}\n` : '') +
                "/usr/bin/node --no-addons -e '" + program.replaceAll("'", "'\\''") + "'";
              return { id: `pr532-preview-bash-${index}`, type: 'function',
                function: { name: 'bash', arguments: JSON.stringify({ command }) } };
            }));
          }
          if (edit) {
            const original = readGitBlob(PR532_BASE, PR532_FILE).toString('utf8');
            const intermediate = '// Controlled intermediate edit.\n' + original;
            if (ordinal === 4) {
              const absent = 'CLIQ_CONTROLLED_MISSING_EDIT_SPAN_V1';
              assert(!original.includes(absent));
              calls.push({ id: 'pr532-preview-rejected-edit', type: 'function', function: { name: 'edit',
                arguments: JSON.stringify({ path: PR532_FILE, old_text: absent, new_text: 'unused controlled replacement' }) } });
            }
            calls.push({ id: `pr532-preview-edit-${ordinal}`, type: 'function', function: { name: 'edit', arguments: JSON.stringify({
              path: PR532_FILE, old_text: ordinal === 4 ? original : intermediate,
              new_text: ordinal === 4 ? intermediate : readGitBlob(PR532_CHECK_SOURCE, PR532_FILE).toString('utf8') }) } });
          }
          const response = Buffer.from(JSON.stringify({ id: 'pr532-preview-' + ordinal, object: 'chat.completion', model,
            choices: [{ index: 0, finish_reason: calls.length ? 'tool_calls' : 'stop', message: calls.length
              ? { role: 'assistant', content: '', tool_calls: calls }
              : { role: 'assistant', content: ordinal === 1 ? 'Run the baseline check.' : 'Run the check against the private repair.' } }],
            usage: { prompt_tokens: 10, completion_tokens: 10, total_tokens: 20 } }));
          scanBytes(response);
          outgoing.writeHead(200, { 'Content-Type': 'application/json', 'Content-Length': String(response.length), Connection: 'close' }); outgoing.end(response);
          return;
        }
        if (dailyJourney) {
          assert.deepEqual(body.tools.map((entry: any) => entry.function.name), expectedToolNames);
          const ordinal = ++postCount; assert(ordinal <= 4, 'normal daily workflow must not resend a completed or unknown model claim');
          const bad = 'export function add(a, b) {\n  return a + b + 1;\n}\n', fixed = 'export function add(a, b) {\n  return a + b;\n}\n';
          if (ordinal > 1) assert.equal(body.messages.filter((entry: any) => entry.role === 'tool' &&
            entry.tool_call_id === 'owned-daily-edit-' + (ordinal === 4 ? 3 : 1)).length, 1);
          if (ordinal === 3) assert(body.messages.some((entry: any) => typeof entry.content === 'string' &&
            entry.content.includes('Verifier "node-tests" failed an assertion (exit 1). Revise the candidate and try again.')),
          'normal daily repair must consume its real bounded assertion diagnostic');
          const edit = ordinal === 1 || ordinal === 3;
          const response = Buffer.from(JSON.stringify({ id: 'owned-daily-' + ordinal, object: 'chat.completion', model,
            choices: [{ index: 0, finish_reason: edit ? 'tool_calls' : 'stop', message: edit ? { role: 'assistant', content: '',
              tool_calls: [{ id: 'owned-daily-edit-' + ordinal, type: 'function', function: { name: 'edit', arguments: JSON.stringify({
                path: 'math.mjs', old_text: ordinal === 1 ? PROVIDER_JOURNEY_FILES['math.mjs'] : bad, new_text: ordinal === 1 ? bad : fixed }) } }] }
              : { role: 'assistant', content: 'The private math fix is ready for its required Node tests.' } }],
            usage: { prompt_tokens: 10, completion_tokens: 10, total_tokens: 20 } }));
          scanBytes(response);
          outgoing.writeHead(200, { 'Content-Type': 'application/json', 'Content-Length': String(response.length), Connection: 'close' }); outgoing.end(response);
          report.transport = { postCount, acceptedTcp, acceptedTls, tls13: true, exactCredentialMatched: true }; return;
        }
        if (mcpJourney) {
          const payload = (mcpRecoveryJourney ? mcpRecoveryModelResponder : journeyKind === 'mcp-stdio' ? mcpStdioModelResponder : mcpModelResponder).respond(body);
          assert(payload, 'the MCP model endpoint accepts only its fixed owned objectives');
          postCount++; const response = Buffer.from(JSON.stringify(payload)); scanBytes(response);
          outgoing.writeHead(200, { 'Content-Type': 'application/json', 'Content-Length': String(response.length), Connection: 'close' });
          outgoing.end(response); return;
        }
        const permissionPayload = permissionResponder.respond(body);
        if (permissionPayload) {
          assert.equal(journeyKind, 'permission');
          postCount++; const response = Buffer.from(JSON.stringify(permissionPayload)); scanBytes(response);
          outgoing.writeHead(200, { 'Content-Type': 'application/json', 'Content-Length': String(response.length), Connection: 'close' }); outgoing.end(response);
          report.transport = { postCount, acceptedTcp, acceptedTls, tls13: true, exactCredentialMatched: true }; return;
        }
        assert.notEqual(journeyKind, 'permission', 'the permission endpoint accepts only its fixed owned objectives');
        const dependencyPayload = await dependencyResponder.respond(body);
        if (dependencyPayload) {
          assert(options.npmDependencyArchive && dependencyArchive);
          dependencyResponder.assertTools(body, expectedToolNames);
          postCount++; const response = Buffer.from(JSON.stringify(dependencyPayload)); scanBytes(response);
          outgoing.writeHead(200, { 'Content-Type': 'application/json', 'Content-Length': String(response.length), Connection: 'close' }); outgoing.end(response);
          report.transport = { postCount, acceptedTcp, acceptedTls, tls13: true, exactCredentialMatched: true }; return;
        }
        const childPayload = await childResponder.respond(body);
        if (childPayload) {
          postCount++; const response = Buffer.from(JSON.stringify(childPayload)); scanBytes(response);
          outgoing.writeHead(200, { 'Content-Type': 'application/json', 'Content-Length': String(response.length), Connection: 'close' }); outgoing.end(response);
          report.transport = { postCount, acceptedTcp, acceptedTls, tls13: true, exactCredentialMatched: true }; return;
        }
        assert.deepEqual(body.tools.map((entry: any) => entry.function.name), expectedToolNames);
        const matches = [...cases, 'ordinary_tools' as const, 'ordinary_tools_cancel' as const, 'ordinary_tools_restart' as const, ...deliverySources].filter(kind => body.messages.some((entry: any) => entry.role === 'user' &&
          typeof entry.content === 'string' && entry.content.includes('Owned installed verifier case: ' + kind + '.')));
        assert.equal(matches.length, 1); const sourceKind = matches[0]!, kind = sourceBehavior(sourceKind);
        const registeredBy = Date.now() + 5000;
        while (!activeCases.has(sourceKind)) { assert(Date.now() < registeredBy); await delay(10); }
        const active = activeCases.get(sourceKind)!; const ordinal = ++active.posts; postCount++;
        assert(ordinal <= (sourceKind === 'ordinary_tools_cancel' ? 1 : kind === 'required_repair' ? 4 : kind === 'required_pass' ? 2 : 1), 'completed or unknown claims must not resend model requests');
        const stoppedTools = sourceKind === 'ordinary_tools_cancel' || sourceKind === 'ordinary_tools_restart';
        const toolsCase = sourceKind === 'ordinary_tools' || stoppedTools, tools = stoppedTools ? [installedBashStopCall] : installedToolsAndSkillsCalls(beforeText, afterText);
        if (sourceKind === 'ordinary_tools') assertInstalledSkillPrompt(body, ordinal > 1);
        const edit = !toolsCase && (kind === 'required_pass' && ordinal === 1 || kind === 'required_repair' && (ordinal === 1 || ordinal === 3));
        const callId = 'owned-verifier-edit-' + ordinal;
        if (toolsCase && ordinal > 1) {
          const replies = body.messages.filter((entry: any) => entry.role === 'tool');
          assert.deepEqual(replies.map((entry: any) => entry.tool_call_id), tools.map(call => call.callId));
          if (stoppedTools) assert(replies.every((entry: any) => typeof entry.content === 'string' && entry.content.includes('controller_stop') && entry.content.includes('CLIQ_BASH_ACTIVE')));
          else {
            assert(replies.some((entry: any) => typeof entry.content === 'string' && entry.content.includes('owned native bash output')));
            assert(replies.some((entry: any) => typeof entry.content === 'string' && entry.content.includes('owned installed reply')));
          }
        } else if (ordinal > 1) {
          assert.equal(body.messages.filter((entry: any) => entry.role === 'tool' && entry.tool_call_id === 'owned-verifier-edit-' + (ordinal % 2 === 0 ? ordinal - 1 : 1)).length, 1);
          if (sourceKind === 'ordinary_git') {
            const reply = body.messages.filter((entry: any) => entry.role === 'tool' && entry.tool_call_id === installedReadOnlyGitCall(afterText).callId);
            assert.equal(reply.length, 1); assert(reply[0].content.includes('CLIQ_PRIVATE_GIT_READ_ONLY_OK'));
            assert(reply[0].content.includes('CLIQ_SIGNED_NODE_FROM_BASH_OK'));
            assert(reply[0].content.includes('CLIQ_SIGNED_SHELL_UTILITIES_OK'));
            assert(reply[0].content.includes('CLIQ_PRIVATE_DIRECTORY_MODE=755'));
          }
        }
        if (kind === 'required_repair' && ordinal === 3) {
          assert(body.messages.some((entry: any) => typeof entry.content === 'string' &&
            entry.content.includes('Verifier "node-tests" failed an assertion (exit 1). Revise the candidate and try again.')), 'the second model turn must consume the actual bounded repair diagnostic');
        }
        if (stoppedTools && ordinal === 1) {
          assert(inspectionClient);
          const cut = accepted(await inspectionClient.send({ protocolVersion: 1, method: 'run.get', runId: active.runId }), 'run.get');
          const run = cut.snapshot.run; assert(run.activeWorkerLaunchId);
          active.initialScriptLease = inspectInstalledWorkerLease(recipe.stateRoot, { uid: ledger.uid, runId: run.id,
            launchId: run.activeWorkerLaunchId, leaseEpoch: run.leaseEpoch, runRevision: run.revision,
            supervisorInstanceId: inspectionClient.supervisorInstanceId, deadlineAt: run.deadlineAt });
          active.initialScriptWorker = run.activeWorkerLaunchId;
          // Hold only this owned HTTPS response. The original worker and lease
          // run normally; no process, clock, authority or store is modified.
          // This leaves a real interval between the original parent lease and
          // the later fixed 60s Bash cap, without lengthening either bound.
          await delay(5000);
        }
        // Hold only this real response while observing the already-running
        // original worker. Its owner must match the authenticated Hello on
        // the same channel as the Run cut and the result/diff refusals.
        if (!edit && (!toolsCase || ordinal > 1)) {
          assert(inspectionClient);
          const cut = accepted(await inspectionClient.send({ protocolVersion: 1, method: 'run.get', runId: active.runId }), 'run.get');
          const run = cut.snapshot.run; assert(run.activeWorkerLaunchId);
          const observed = inspectInstalledWorkerIdentity(recipe.stateRoot, { uid: ledger.uid, runId: run.id,
            launchId: run.activeWorkerLaunchId, leaseEpoch: run.leaseEpoch, runRevision: run.revision,
            supervisorInstanceId: inspectionClient.supervisorInstanceId, deadlineAt: run.deadlineAt });
          assert.equal('linux-proc-start-ticks:' + await fixtureProcess(observed.pid, ledger.uid), observed.processStartToken);
          active.identities.push(observed);
          for (const method of ['run.result', 'run.diff']) {
            const unavailable = await inspectionClient.send({ protocolVersion: 1, method, runId: run.id });
            assert.equal(canonicalSha256(unavailable), canonicalSha256({ protocolVersion: 1, ok: false, method, error: {
              schemaVersion: 1, code: 'RESULT_UNAVAILABLE', messageCode: 'run.result_unavailable', retryable: true,
              runId: run.id, status: run.status, currentRevision: run.revision } }));
          }
        }
        const payload = { id: 'owned-' + kind + '-' + ordinal, object: 'chat.completion', model,
          choices: [{ index: 0, finish_reason: edit || toolsCase && ordinal === 1 ? 'tool_calls' : 'stop', message: toolsCase && ordinal === 1
            ? { role: 'assistant', content: '', tool_calls: tools.map(call => ({ id: call.callId, type: 'function',
              function: { name: call.name, arguments: JSON.stringify(call.input) } })) } : edit
            ? { role: 'assistant', content: '', tool_calls: [{ id: callId, type: 'function', function: { name: 'edit',
              arguments: JSON.stringify({ path: 'example.txt', old_text: ordinal === 3 ? afterText : beforeText,
                new_text: ordinal === 3 ? fixedText : afterText }) } }, ...(sourceKind === 'ordinary_git' ? (() => {
                  const call = installedReadOnlyGitCall(afterText);
                  return [{ id: call.callId, type: 'function', function: { name: call.name, arguments: JSON.stringify(call.input) } }];
                })() : [])] }
            : { role: 'assistant', content: 'The owned candidate is ready for its frozen Node verifier.' } }],
          usage: { prompt_tokens: 10, completion_tokens: 10, total_tokens: 20 } };
        const response = Buffer.from(JSON.stringify(payload)); scanBytes(response);
        if (ordinal === 2 && active.finalModelResponseSent) outgoing.once('finish', active.finalModelResponseSent);
        outgoing.writeHead(200, { 'Content-Type': 'application/json', 'Content-Length': String(response.length), Connection: 'close' }); outgoing.end(response);
        report.transport = { postCount, acceptedTcp, acceptedTls, tls13: true, exactCredentialMatched: true };
      } catch (error) { noteResponderFailure(error); incoming.destroy(); outgoing.destroy(); }
    });
    server.on('connection', socket => { acceptedTcp++; sockets.push(new Promise<void>(resolve => socket.once('close', resolve))); });
    server.on('secureConnection', socket => { acceptedTls++; if (socket.getProtocol() !== 'TLSv1.3') { noteResponderFailure(new Error('owned responder TLS version refused')); socket.destroy(); } });
    server.on('tlsClientError', () => { noteResponderFailure(new Error('owned responder TLS handshake refused')); });
    await new Promise<void>((resolve, reject) => { server!.once('error', reject); server!.listen(0, '127.0.0.1', resolve); });
    if (dependencyArchive) {
      registryServer = createServer({ key, cert, minVersion: 'TLSv1.3', maxVersion: 'TLSv1.3', maxHeaderSize: 65536 }, (incoming, outgoing) => {
        try {
          assert.equal(incoming.method, 'GET'); assert.equal(incoming.url, INSTALLED_DEPENDENCY_PACKAGE_PATH);
          for (const header of ['authorization', 'proxy-authorization', 'cookie', 'transfer-encoding']) assert.equal(incoming.headers[header], undefined);
          assert(incoming.headers['content-length'] === undefined || incoming.headers['content-length'] === '0');
          assert(++registryGets <= 4, 'one original GET per whole acquisition must not resend');
          scanBytes(dependencyArchive);
          outgoing.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Content-Length': String(dependencyArchive.length), Connection: 'close' });
          outgoing.end(dependencyArchive);
        } catch (error) { noteResponderFailure(error); incoming.destroy(); outgoing.destroy(); }
      });
      registryServer.on('connection', socket => registrySockets.push(new Promise<void>(resolve => socket.once('close', resolve))));
      registryServer.on('tlsClientError', () => noteResponderFailure(new Error('owned public registry TLS handshake refused')));
      await new Promise<void>((resolve, reject) => { registryServer!.once('error', reject); registryServer!.listen(0, '127.0.0.1', resolve); });
      const address = registryServer.address(); assert(address && typeof address === 'object'); registryOrigin = `https://127.0.0.1:${address.port}`;
    }
    key.fill(0); const address = server.address(); assert(address && typeof address === 'object');
    const pin = sha256Bytes(new X509Certificate(cert).publicKey.export({ type: 'spki', format: 'der' }));
    ownedModelFixture = { provider: 'openai-compatible', model,
      target: { hostAscii: '127.0.0.1', port: address.port, basePath: '/v1' },
      tls: { serverNameAscii: 'installed-verifier-fixture.invalid', caPem: cert, spkiSha256Pins: [pin] },
      claims: { nativeToolCalling: true, streaming: false, trustedUsageEvidence: false, contextLimitTokens: pr532 ? 1_000_000 : 32768, maxOutputTokens: pr532 ? 8192 : 4096 },
      requestTokenCeiling: { inputTokens: pr532 ? 1_000_000 : 32768, outputTokens: pr532 ? 8192 : 4096, cacheReadTokens: 0, cacheWriteTokens: 0 },
      validFrom: new Date(Date.now() - 60000).toISOString(),
      validThrough: new Date(Date.now() + (mcpStatusUserReplay ? 3 : 2) * 60 * 60 * 1000).toISOString() };
    }
    const buildOptions = { guestToolchain: 'node-test-v1' as const, publicationRetirementDiagnostics: options.publicationRetirementDiagnostics,
      serverAuthenticationDiagnostics: options.publicationRetirementDiagnostics,
      ...(storeFailureDiagnostics ? { storeFailureDiagnostics: true as const } : {}),
      resourceDiagnostics: true as const,
      ...(dailyJourney ? { headlessSchemaVersion: 3 as const } : {}),
      ...(journeyKind === 'verifier' ? { bundledSkills: installedBundledSkill() } : {}),
      ...(journeyKind === 'mcp' || mcpRecoveryJourney ? { mcpHttp: true as const } : {}),
      ...(journeyKind === 'mcp-stdio' || mcpRecoveryJourney ? { mcpStdio: true as const } : {}),
      ...(mcpRecoveryJourney ? { mcpRecovery: true as const } : {}),
      ...(options.npmDependencyArchive ? { npmDependencyArchive: options.npmDependencyArchive } : {}),
      ...(pr532 ? { npmDependencyArchive: pr532.npmArchive, previewTsx: true as const } : {}),
      ...(journeyKind === 'verifier' || journeyKind === 'permission' ? { guestImageProfile: 'qualification_max' as const } : {}) };
    const signed = options.provider
      ? await buildInstalledProviderQualificationPackage(recipe.buildFixture, options.provider.definition, buildOptions)
      : await buildInstalledSupervisorPackage(recipe.buildFixture, 'complete', ownedModelFixture, buildOptions);
    assert(signed.guestToolchain && signed.modelAuthority);
    expectedToolNames = signed.modelAuthority.tools.value.entries.map(entry => entry.name);
    const installer = await build({ entryPoints: [fileURLToPath(new URL('./installed-runtime-installer.ts', import.meta.url))],
      outfile: recipe.installerEntry, bundle: true, platform: 'node', format: 'esm', target: 'node22.13', metafile: true, write: false });
    assert(Object.values(installer.metafile!.outputs).flatMap(value => value.imports).every(value => value.external && value.path.startsWith('node:')));
    assert.equal(installer.outputFiles!.length, 1);
    await writeFile(recipe.installerEntry, installer.outputFiles![0]!.contents, { flag: 'wx', mode: 0o444 });
    await writeFile(installedClientDriver, await buildInstalledClientDriver(installedClientDriver), { flag: 'wx', mode: 0o444 });
    await writeFile(recipe.releaseKeysFile, canonicalJsonBytes(signed.releaseKeys), { flag: 'wx', mode: 0o444 });
    let mcpBirthDecoder: { image: string; digest: string; byteCount: number } | undefined;
    if (mcpRecoveryJourney && !mcpStatusUserReplay) {
      const entry = signed.bundle.entries.find(entry => entry.entryId === 'state_owner_native');
      const original = signed.contents.find(entry => entry.entryId === 'state_owner_native');
      assert(entry?.executable && entry.role === 'platform_helper' && original && original.relativePath === entry.relativePath);
      assert.equal(original.bytes.length, entry.byteCount); assert.equal(sha256Bytes(original.bytes), entry.digest);
      // Only this root-owned copy is executable in the outer observer. The
      // ordinary installer still receives the original transferred package.
      const image = path.join(recipe.buildFixture, 'mcp-recovery-birth-decoder.node');
      await writeFile(image, original.bytes, { flag: 'wx', mode: 0o500 });
      mcpBirthDecoder = { image, digest: entry.digest, byteCount: entry.byteCount };
    }
    await transferPackage(recipe.packageRoot, ledger.uid, ledger.gid);
    const cliqHome = path.join(ledger.home, '.cliq'); await mkdir(cliqHome, { mode: 0o700 }); await chown(cliqHome, ledger.uid, ledger.gid);
    let bundleDigest: string;
    if (dailyJourney) {
      // The normal daily fixture's cold-install budget is separate from product deadlines.
      await dailyCommand(['setup'], 60_000);
      bundleDigest = canonicalSha256(signed.bundle);
    } else {
      const installerArgs = [recipe.installerEntry, recipe.packageRoot, recipe.stateRoot, recipe.releaseKeysFile];
      let stdout: string;
      if (options.publicationRetirementDiagnostics) {
        // Only the fixed delayed-volume campaigns need a larger fixture window.
        const installation = await joinedFixtureCommand([process.execPath, ...installerArgs], 90_000, {
          installerDiagnostics: rows => {
            for (const row of rows) console.log(encodeInstalledInstallerDiagnostic(row));
          }
        });
        try { stdout = installation.stdout.toString('utf8'); }
        finally { installation.stdout.fill(0); installation.stderr.fill(0); }
      } else {
        const installation = command(process.execPath, installerArgs);
        assert.equal(installation.status, 0); stdout = installation.stdout;
      }
      bundleDigest = (parseJsonStrict(stdout.trim()) as { bundleDigest: string }).bundleDigest;
    }
    assert.equal(bundleDigest, canonicalSha256(signed.bundle));
    assert.equal(signed.bundle.schemaVersion, 2); assert.equal(signed.bundle.installedLayout, 'single_cas_streams_v1');
    const imageRef = signed.guestToolchain.manifest.guestImageRef;
    const guestImageEntry = signed.bundle.entries.filter(entry => entry.digest === imageRef);
    assert.equal(guestImageEntry.length, 1); assert.equal(guestImageEntry[0]!.executable, false);
    const imageCopies = [
      { filename: path.join(recipe.buildFixture, 'guest-image/guest-toolchain.ext4'), uid: 0 },
      { filename: path.join(recipe.packageRoot, guestImageEntry[0]!.relativePath), uid: ledger.uid },
      { filename: path.join(recipe.stateRoot, 'cas', imageRef), uid: ledger.uid },
    ];
    assert.equal(imageCopies.length, 3);
    await verifyIndependentDataCopies(imageCopies, imageRef, signed.guestToolchain.manifest.guestImageByteCount);
    await assert.rejects(lstat(path.join(recipe.stateRoot, 'runtime/bundles', bundleDigest, guestImageEntry[0]!.relativePath)), { code: 'ENOENT' });
    report.bundle = { bundleDigest, manifestDigest: signed.bundle.manifestDigest,
      guestToolchainManifestRef: signed.guestToolchain.manifestRef, guestImageRef: signed.guestToolchain.manifest.guestImageRef,
      guestImageByteCount: signed.guestToolchain.manifest.guestImageByteCount,
      installedLayout: 'single_cas_streams_v1', manifestSchemaVersion: 2, completeImageCopiesVerified: true,
      actualReadOnlyImageCopies: imageCopies.length, totalImageCopyBytes: imageCopies.length * signed.guestToolchain.manifest.guestImageByteCount,
      imageCopiesInCompleteSecretWriterCorpus: 1, unchangedCorpusByteLimit: 512 * 1024 * 1024,
      ...(options.pr532 ? { wholeProjectCorpusStreamLimit: 8192 } : { unchangedCorpusStreamLimit: 4096 }),
      ...(signed.guestToolchain.imageLayout.kind === 'compact' ? { guestImageLayout: signed.guestToolchain.imageLayout } : {}) };
    if (options.npmDependencyArchive || pr532) {
      const data = signed.bundle.entries.filter(entry => entry.entryId === NPM_DATA_RECIPE.entryId);
      assert.equal(data.length, 1); assert.equal(data[0]!.digest, NPM_DATA_RECIPE.completeImageDigest);
      assert.equal(data[0]!.byteCount, NPM_DATA_RECIPE.completeImageBytes); assert.equal(data[0]!.executable, false);
      await verifyIndependentDataCopies([{ filename: path.join(recipe.packageRoot, data[0]!.relativePath), uid: ledger.uid },
        { filename: path.join(recipe.stateRoot, 'cas', data[0]!.digest), uid: ledger.uid }], data[0]!.digest, data[0]!.byteCount);
      await assert.rejects(lstat(path.join(recipe.stateRoot, 'runtime/bundles', bundleDigest, data[0]!.relativePath)), { code: 'ENOENT' });
    }
    mark('actual_secret_service_and_credential');
    await mkdir(recipe.controlDirectory, { mode: 0o700 }); await chown(recipe.controlDirectory, ledger.uid, ledger.gid);
    daemon = spawn('/usr/sbin/runuser', [...prefix, '/usr/bin/gnome-keyring-daemon', '--foreground', '--components=secrets', '--unlock',
      '--control-directory=' + recipe.controlDirectory], { env: environment, stdio: ['pipe', 'ignore', 'ignore'] });
    daemonExit = new Promise<void>((resolve, reject) => { daemon!.once('close', () => resolve()); daemon!.once('error', reject); });
    daemon.stdin!.on('error', () => {}); daemon.stdin!.end(password);
    const serviceBy = Date.now() + 10000;
    for (;;) {
      const owner = command('/usr/bin/busctl', ['--address=unix:path=/run/user/' + ledger.uid + '/bus', 'call', 'org.freedesktop.DBus',
        '/org/freedesktop/DBus', 'org.freedesktop.DBus', 'NameHasOwner', 's', 'org.freedesktop.secrets']);
      assert.equal(owner.status, 0); if (owner.stdout.trim() === 'b true') break;
      assert(Date.now() < serviceBy && daemon.exitCode === null); await delay(20);
    }
    const platform = observeSecretService(); assert.deepEqual(platform.items, []); assert(daemon.pid);
    await fixtureProcess(daemon.pid, 0, process.pid);
    daemonPid = platform.servicePid; daemonStart = await fixtureProcess(daemonPid!, ledger.uid, daemon.pid);
    assert.equal(await readlink('/proc/' + daemonPid + '/exe'), '/usr/bin/gnome-keyring-daemon');
    const daemonImage = await stat('/proc/' + daemonPid + '/exe', { bigint: true }), namedDaemon = await lstat('/usr/bin/gnome-keyring-daemon', { bigint: true });
    for (const field of imageFields) assert.equal(daemonImage[field], namedDaemon[field]);
    if (!dailyJourney) {
      const setup = await joinedFixtureCommand([path.join(recipe.stateRoot, 'runtime/bootstrap'), '--bootstrap-credential',
        canonicalJsonBytes({ schemaVersion: 1, kind: 'install_services' }).toString('base64url')], delayedBootstrap ? 180_000 : 60_000);
      try {
        const installed = parseJsonStrict(setup.stdout.toString('utf8').trim()) as { schemaVersion: 1; supervisorUnit: string; keeperUnit: string };
        assert.deepEqual(Object.keys(installed).sort(), ['schemaVersion', 'supervisorUnit', 'keeperUnit'].sort()); assert.equal(installed.schemaVersion, 1);
        for (const unit of [installed.supervisorUnit, installed.keeperUnit]) assert.match(unit, /^[A-Za-z0-9][A-Za-z0-9_.@:-]{0,240}\.service$/u);
        services = installed;
      } finally { setup.stdout.fill(0); setup.stderr.fill(0); }
    }
    const root = await lstat(recipe.stateRoot, { bigint: true });
    const rootDigest = canonicalSha256({ schemaVersion: 1, format: 'cliq-state-root-identity-v1', platform: 'linux',
      canonicalAbsolutePath: recipe.stateRoot, ownerUid: ledger.uid, deviceId: root.dev.toString(), directoryFileId: root.ino.toString(),
      mode: 448, openedNoFollow: true, layoutVersion: 1 });
    if (dailyJourney) {
      const profiles = installedServiceProfiles(recipe.stateRoot, rootDigest);
      services = { keeperUnit: profiles.keeper.unit, supervisorUnit: profiles.supervisor.unit };
    }
    assert(services);
    const principal = identityHash('cliq-local-principal-v1', rootDigest, 'linux', ledger.uid);
    const registration: EndpointRegistrationV1 = { schemaVersion: 1, format: 'cliq-endpoint-registration-v1',
      endpointRegistrationId: options.provider ? 'installed-provider-endpoint' : 'installed-verifier-endpoint', registrationKind: 'user', ownerPrincipalId: principal,
      purposes: ['model_endpoint'], ...signed.modelAuthority.endpoint, createdAt: new Date().toISOString(), registrationDigest: '' };
    registration.registrationDigest = digestOmitting(registration, 'registrationDigest');
    const registerCore = { schemaVersion: 1, kind: 'register', ownerPrincipalId: principal, registration,
      expectedRegistrationArtifactRef: canonicalSha256(registration), commandDigest: '' };
    if (!dailyJourney) {
      await registerEndpoint(canonicalJsonBytes({
        schemaVersion: 1, kind: 'commit', requestId: nextId(), commandCore: { ...registerCore, commandDigest: digestOmitting(registerCore, 'commandDigest') } }));
    }
    const registryEndpointId = 'installed-public-dependency-registry';
    if (registryOrigin) {
      const target = { scheme: 'https' as const, hostAscii: '127.0.0.1', port: Number(new URL(registryOrigin).port), basePath: '/', redirectPolicy: 'reject_all' as const };
      const tls = signed.modelAuthority.endpoint.tls, tlsPolicyDigest = canonicalSha256(tls);
      const dependencyRegistration: EndpointRegistrationV1 = { schemaVersion: 1, format: 'cliq-endpoint-registration-v1',
        endpointRegistrationId: registryEndpointId, registrationKind: 'user', ownerPrincipalId: principal, purposes: ['dependency_registry'],
        target, tls, tlsPolicyDigest, endpointIdentityDigest: canonicalSha256({ target, tlsPolicyDigest }), createdAt: new Date().toISOString(), registrationDigest: '' };
      dependencyRegistration.registrationDigest = digestOmitting(dependencyRegistration, 'registrationDigest');
      const core = { schemaVersion: 1, kind: 'register', ownerPrincipalId: principal, registration: dependencyRegistration,
        expectedRegistrationArtifactRef: canonicalSha256(dependencyRegistration), commandDigest: '' };
      const registered = command(path.join(recipe.stateRoot, 'runtime/bootstrap'), ['--bootstrap-endpoint'], canonicalJsonBytes({
        schemaVersion: 1, kind: 'commit', requestId: nextId(), commandCore: { ...core, commandDigest: digestOmitting(core, 'commandDigest') } }));
      assert.equal(decodeEndpointAuthorityOperation(success(registered, 'operation')).disposition, 'registered');
    }
    if (pr532) {
      const target = { scheme: 'https' as const, hostAscii: PR532_REGISTRY, port: 443, basePath: PR532_REGISTRY_BASE, redirectPolicy: 'reject_all' as const };
      const tls = { ...registration.tls, serverNameAscii: PR532_REGISTRY, spkiSha256Pins: [pr532.registryPin] };
      const tlsPolicyDigest = canonicalSha256(tls);
      const dependencyRegistration: EndpointRegistrationV1 = { schemaVersion: 1, format: 'cliq-endpoint-registration-v1',
        endpointRegistrationId: PR532_REGISTRY_ID, registrationKind: 'user', ownerPrincipalId: principal, purposes: ['dependency_registry'],
        npmLockOrigin: 'https://registry.npmjs.org',
        target, tls, tlsPolicyDigest, endpointIdentityDigest: canonicalSha256({ target, tlsPolicyDigest }),
        createdAt: new Date().toISOString(), registrationDigest: '' };
      dependencyRegistration.registrationDigest = digestOmitting(dependencyRegistration, 'registrationDigest');
      const core = { schemaVersion: 1, kind: 'register', ownerPrincipalId: principal, registration: dependencyRegistration,
        expectedRegistrationArtifactRef: canonicalSha256(dependencyRegistration), commandDigest: '' };
      await registerEndpoint(canonicalJsonBytes({ schemaVersion: 1, kind: 'commit', requestId: nextId(),
        commandCore: { ...core, commandDigest: digestOmitting(core, 'commandDigest') } }));
    }
    const credentialId = options.provider ? 'installed-provider-credential' : 'installed-verifier-credential';
    if (journeyKind === 'mcp') for (const kind of INSTALLED_MCP_CASES) {
      const endpointRegistrationId = `installed-mcp-${kind}`, target = { ...registration.target, basePath: `/mcp/${kind}` };
      const endpoint: EndpointRegistrationV1 = { schemaVersion: 1, format: 'cliq-endpoint-registration-v1',
        endpointRegistrationId, registrationKind: 'user', ownerPrincipalId: principal, purposes: ['mcp_streamable_http'], target,
        tls: registration.tls, tlsPolicyDigest: registration.tlsPolicyDigest,
        endpointIdentityDigest: canonicalSha256({ target, tlsPolicyDigest: registration.tlsPolicyDigest }),
        createdAt: new Date().toISOString(), registrationDigest: '' };
      endpoint.registrationDigest = digestOmitting(endpoint, 'registrationDigest');
      const core = { schemaVersion: 1, kind: 'register', ownerPrincipalId: principal, registration: endpoint,
        expectedRegistrationArtifactRef: canonicalSha256(endpoint), commandDigest: '' };
      const registered = command(path.join(recipe.stateRoot, 'runtime/bootstrap'), ['--bootstrap-endpoint'], canonicalJsonBytes({
        schemaVersion: 1, kind: 'commit', requestId: nextId(), commandCore: { ...core, commandDigest: digestOmitting(core, 'commandDigest') } }));
      assert.equal(decodeEndpointAuthorityOperation(success(registered, 'operation')).disposition, 'registered');
      mcpEndpointIds.set(kind, endpointRegistrationId);
    }
    if (mcpRecoveryJourney) {
      const target = { ...registration.target, basePath: MCP_RETRY_HTTP_PATH };
      const endpoint: EndpointRegistrationV1 = { schemaVersion: 1, format: 'cliq-endpoint-registration-v1',
        endpointRegistrationId: mcpRecoveryHttpEndpointId, registrationKind: 'user', ownerPrincipalId: principal, purposes: ['mcp_streamable_http'], target,
        tls: registration.tls, tlsPolicyDigest: registration.tlsPolicyDigest,
        endpointIdentityDigest: canonicalSha256({ target, tlsPolicyDigest: registration.tlsPolicyDigest }), createdAt: new Date().toISOString(), registrationDigest: '' };
      endpoint.registrationDigest = digestOmitting(endpoint, 'registrationDigest');
      const core = { schemaVersion: 1, kind: 'register', ownerPrincipalId: principal, registration: endpoint,
        expectedRegistrationArtifactRef: canonicalSha256(endpoint), commandDigest: '' };
      await registerEndpoint(canonicalJsonBytes({
        schemaVersion: 1, kind: 'commit', requestId: nextId(), commandCore: { ...core, commandDigest: digestOmitting(core, 'commandDigest') } }));
    }
    const enrollment = { schemaVersion: 1, kind: 'enroll', requestId: nextId(), credentialGrantId: credentialId,
      purpose: 'model_endpoint', endpointRegistrationId: registration.endpointRegistrationId,
      secretSubmissionId: options.provider ? 'installed-provider-owned-secret' : 'installed-verifier-fixture-secret',
      expiresAt: options.provider ? options.provider.definition.validThrough : '2099-01-01T00:00:00.000Z' };
    const enrollDiagnostic = {} as InstalledEnrollDiagnostic;
    report.enrollDiagnostic = enrollDiagnostic;
    const summarizeUnits = () => {
      const precedingFailure = report.commandJoinFailure;
      const summary = (unit: string) => {
        const value = show(unit);
        const activeState = ['active', 'activating', 'inactive', 'deactivating', 'failed', 'reloading', 'maintenance'].includes(value.ActiveState!)
          ? value.ActiveState : 'other';
        const subState = ['running', 'dead', 'failed', 'start', 'start-pre', 'start-post', 'exited', 'auto-restart',
          'stop', 'stop-sigterm', 'stop-sigkill', 'stop-post', 'final-sigterm', 'final-sigkill'].includes(value.SubState!) ? value.SubState : 'other';
        return { activeState, subState };
      };
      try { return { keeper: summary(services!.keeperUnit), supervisor: summary(services!.supervisorUnit) }; }
      catch { return { kind: 'unavailable' }; }
      finally {
        // Diagnostic-only probes do not replace the main command's original
        // failure classification or invent a new admission requirement.
        if (precedingFailure === undefined) delete report.commandJoinFailure;
        else report.commandJoinFailure = precedingFailure;
      }
    };
    // Live sampling performs no synchronous external command. These two fixed
    // manager cuts lie outside the original 60s enroll lifetime, not inside a
    // timer callback that could prevent it from firing on time.
    report.enrollUnitStates = { before: summarizeUnits(), liveObserved: false, afterJoin: { kind: 'unavailable' } };
    if (dailyJourney) await dailyCommand(['models', 'add', dailyAlias, '--api-key-stdin'], 60_000, secret);
    else {
    let enrollmentResult: Awaited<ReturnType<typeof runOwnedEnrollDiagnostic>>;
    const enrollmentStarted = performance.now();
    const enrollmentDeadline = delayedBootstrap ? 180_000 : 60_000;
    try {
      enrollmentResult = await runOwnedEnrollDiagnostic({ command: { executable: '/usr/sbin/runuser',
        args: [...prefix, path.join(recipe.stateRoot, 'runtime/bootstrap'), '--bootstrap-credential', canonicalJsonBytes(enrollment).toString('base64url')],
        env: environment, cwd: ledger.home }, input: secret, uid: ledger.uid,
        bootstrapImage: path.join(recipe.stateRoot, 'runtime/bootstrap'),
        installedImage: path.join(recipe.stateRoot, 'runtime/bundles', bundleDigest, 'supervisor'), originalDeadlineMs: enrollmentDeadline,
        ...(delayedBootstrap ? { fixtureScope: 'delayed_delivery' as const } : {}),
        scanner, diagnostic: enrollDiagnostic, observeOwner: () => {
          try {
            const owners = inspectInstalledOwnerHistory(recipe.stateRoot).owners;
            if (owners.length > 2) return { kind: 'unavailable' };
            const owner = owners.at(-1);
            return owner ? { kind: owner.state === 'active' ? 'active' : 'terminal', epoch: owner.ownerEpoch } : { kind: 'absent' };
          } catch (error) {
            const value = error as { code?: unknown; errcode?: unknown };
            return { kind: value?.code === 'ERR_SQLITE_ERROR' && typeof value.errcode === 'number' && (value.errcode & 255) === 5 ? 'busy' : 'unavailable' };
          }
        } });
      const enrollmentFailure = fixtureCommandJoinDiagnostic(enrollmentResult, enrollmentDeadline, enrollmentStarted);
      if (enrollmentFailure) report.commandJoinFailure ??= enrollmentFailure;
    } finally {
      if (enrollDiagnostic.processAndPipesJoined && enrollDiagnostic.authJoined) report.enrollUnitStates.afterJoin = summarizeUnits();
      // A plain Node SQLite path cannot honestly guarantee both no-follow and
      // the original live WAL identity. Never open the main FD with a wrong
      // sidecar path, create raw snapshots, or call unreadable state absent.
      report.enrollCredentialAfterJoin = { kind: 'unavailable', reason: 'no_safe_readonly_wal_reader' };
    }
    assert.equal(enrollmentResult.error, undefined, 'actual fixture command must join'); assert.equal(enrollmentResult.signal, null);
    const enrolled = decodeCredentialAuthorityOperation(success(enrollmentResult, 'operation'));
    assert.equal(enrolled.phase, 'committed'); assert.equal(enrolled.ownerPrincipalId, principal); assert.equal(enrolled.attempt, 1);
    }
    const enrolledPlatform = observeSecretService(); assert.equal(enrolledPlatform.items.length, 1);
    assert.equal(enrolledPlatform.servicePid, platform.servicePid); assert.equal(enrolledPlatform.nameOwner, platform.nameOwner);
    const keeperBefore = show(services.keeperUnit), supervisorBefore = show(services.supervisorUnit);
    const installedImage = path.join(recipe.stateRoot, 'runtime/bundles', bundleDigest, 'supervisor');
    for (const shown of [keeperBefore, supervisorBefore]) {
      assert.equal(shown.ActiveState, 'active'); assert.equal(shown.SubState, 'running'); assert.equal(shown.MainPID, shown.ExecMainPID);
      assert.equal(shown.Type, 'exec'); assert.equal(shown.Delegate, 'yes'); assert.equal(shown.KillMode, 'control-group');
      assert.equal(shown.TimeoutStopUSec, '2s'); assert.match(shown.InvocationID!, /^[0-9a-f]{32}$/u);
      assert.equal(await readlink('/proc/' + shown.MainPID + '/exe'), installedImage);
    }
    const keeperReady = await readFile(path.join(recipe.stateRoot, 'runtime/keeper.ready'));
    if (options.publicationRetirementDiagnostics || storeFailureDiagnostics) {
      // Actual live binding before the first public-client attempt. A missing
      // observation stays unavailable; never reconstruct it after a failure.
      let bindingStage: BindingFailureStage = 'owner_history';
      try {
        const owners = inspectInstalledOwnerHistory(recipe.stateRoot, stage => { bindingStage = `owner_history_${stage}`; }).owners;
        bindingStage = 'owner_cardinality'; assert.equal(owners.length, 1);
        bindingStage = 'owner_state'; assert.equal(owners[0]!.state, 'active');
        bindingStage = 'owner_bundle';
        assert.equal(owners[0]!.runtimeBundleRef, bundleDigest);
        const entry = signed.bundle.entries.find(entry => entry.role === 'supervisor'); assert(entry);
        const pid = Number(supervisorBefore.MainPID);
        bindingStage = 'owner_process';
        const actual = await qualifyInstalledOwnerProcess({ stateRoot: recipe.stateRoot, uid: ledger.uid,
          pid, selectedImage: installedImage, imageDigest: entry.digest }, owners[0]!, {});
        bindingStage = 'process_start';
        assert.equal('linux-proc-start-ticks:' + await fixtureProcess(pid, ledger.uid), actual.processStartToken);
        bindingStage = 'unit_recheck';
        const same = show(services.supervisorUnit);
        assert.equal(same.MainPID, supervisorBefore.MainPID); assert.equal(same.InvocationID, supervisorBefore.InvocationID);
        const binding = Object.freeze({ pid, processStartToken: actual.processStartToken,
          invocationId: supervisorBefore.InvocationID!, windowOpenedAt: Date.now() });
        if (options.publicationRetirementDiagnostics) serverAuthenticationBinding = Object.freeze(binding);
        if (storeFailureDiagnostics) storeFailureBinding = binding;
      } catch {
        // Fixed local stage only: never inspect the original error or replace
        // its missing preexisting producer with a later image/owner selection.
        if (storeFailureDiagnostics) storeBindingFailureStage = bindingStage;
      }
    }
    try { client = await persistentClient(); inspectionClient = await persistentClient(); }
    catch (original) {
      if (options.publicationRetirementDiagnostics && original instanceof InstalledClientConsumerDeadlineError &&
          original.diagnostic.stage === 'ready' && original.diagnostic.lastObservedDriverStage === 'authentication' &&
          (original.diagnostic.authentication?.at(-1)?.stage === 'hello_exchange_started' ||
           original.diagnostic.authentication?.at(-1)?.stage === 'hello_received')) {
        serverAuthenticationFailure = true;
        report.serverAuthentication = { diagnosticOnly: true, kind: 'unavailable',
          reason: serverAuthenticationBinding ? 'original_join_missing' : 'preexisting_binding_missing' };
      }
      throw original; // Preserve the original consumer deadline and its timing.
    }
    const readinessBy = Date.now() + 5000, statusRemaining = readinessBy - Date.now();
    assert(statusRemaining > 0, 'public control readiness exceeded the original five-second budget');
    assert.equal((await send({ protocolVersion: 1, method: 'supervisor.status' }, 'supervisor.status', statusRemaining)).health, 'ready');
    const originalOwner = await waitForInstalledOwnerHistory(recipe.stateRoot, readinessBy); assert.equal(originalOwner.owners.length, 1);
    assert.equal(originalOwner.owners[0]!.state, 'active'); assert.equal(originalOwner.owners[0]!.runtimeBundleRef, bundleDigest);
    const initialOwnerImage = parseJsonStrict((await readCas(originalOwner.owners[0]!.processIdentityRef)).toString('utf8')) as Record<string, any>;
    assert.equal(initialOwnerImage.pid, Number(supervisorBefore.MainPID));
    if (storeFailureDiagnostics && !storeFailureBinding) {
      // The early optional read can encounter a real rollback-journal lock at
      // its fixed schema stage. Reuse the complete cut already obtained inside
      // the original readiness budget, before any Session/source attempt. No
      // later failure or absent process can supply this live binding.
      try {
        const entry = signed.bundle.entries.find(entry => entry.role === 'supervisor'); assert(entry);
        const pid = Number(supervisorBefore.MainPID);
        const actual = await qualifyInstalledOwnerProcess({ stateRoot: recipe.stateRoot, uid: ledger.uid,
          pid, selectedImage: installedImage, imageDigest: entry.digest }, originalOwner.owners[0]!, {});
        assert.equal('linux-proc-start-ticks:' + await fixtureProcess(pid, ledger.uid), actual.processStartToken);
        const same = show(services.supervisorUnit);
        assert.equal(same.MainPID, supervisorBefore.MainPID); assert.equal(same.InvocationID, supervisorBefore.InvocationID);
        storeFailureBinding = Object.freeze({ pid, processStartToken: actual.processStartToken,
          invocationId: supervisorBefore.InvocationID!, windowOpenedAt: Date.now() });
      } catch {
        // Keep the early fixed failure stage and the binding absent. Diagnosis
        // never replaces the original failure or creates execution authority.
      }
    }
    report.cases = [];
    await mkdir(recipe.workspace, { mode: 0o700 }); await chown(recipe.workspace, ledger.uid, ledger.gid);
    if (mcpJourney) {
      assert(client);
      if (journeyKind === 'mcp') {
      const missingEndpoint = request({ protocolVersion: 1, method: 'mcp.register', requestId: nextId(),
        registrationId: 'owned-mcp-missing-endpoint', target: { kind: 'streamable_http',
          endpointRegistrationId: 'installed-mcp-missing-endpoint', credentialGrantIds: [] },
        assertStatelessPerCall: true, toolRecovery: {} });
      const preclaim = () => inspectInstalledMcpPreclaimRefusal(recipe.stateRoot, ledger.uid, principal,
        missingEndpoint.requestId, missingEndpoint.registrationId);
      const beforeRefusal = preclaim();
      assert.equal(beforeRefusal.attempts, 0); assert.equal(beforeRefusal.claims, 0); assert.equal(beforeRefusal.registrations, 0);
      assert.equal(mcpHandler.posts(), 0); assert.equal(postCount, 0); assert.equal(acceptedTcp, 0); assert.equal(acceptedTls, 0);
      const refused = await client.send(missingEndpoint, 30_000);
      recordRefusal(refused, 'mcp.register');
      assert(canonicalJsonBytes(refused).equals(canonicalJsonBytes({ protocolVersion: 1, ok: false, method: 'mcp.register', error: {
        schemaVersion: 1, code: 'INVALID_REQUEST', retryable: false, messageCode: 'control.invalid_request',
        issues: [{ path: 'request', issueCode: 'invalid_request' }] } })), 'MCP preclaim refusal differs from its exact canonical wire envelope');
      const status = accepted(await client.send({ protocolVersion: 1, method: 'supervisor.status' }, 30_000), 'supervisor.status');
      assert.equal(status.supervisorInstanceId, client.hello.supervisorInstanceId);
      const afterRefusal = preclaim(); assert.deepEqual(afterRefusal, beforeRefusal);
      assert.equal(mcpHandler.posts(), 0); assert.equal(postCount, 0); assert.equal(acceptedTcp, 0); assert.equal(acceptedTls, 0);
      report.mcpPreclaimRefusal = { diagnosticOnly: true, code: 'INVALID_REQUEST', sameAuthenticatedConnection: true,
        attempts: afterRefusal.attempts, claims: afterRefusal.claims, registrations: afterRefusal.registrations,
        endpointPosts: mcpHandler.posts(), acceptedTcp, acceptedTls };
      }
      const sendMcp = async (frame: Record<string, any>, timeout = 30_000) => {
        assert(client); const response = await client.send(frame, timeout); recordRefusal(response, frame.method); return response;
      };
      const absent = async (pid: number, start: string) => {
        assert(Number.isSafeInteger(pid) && pid > 0 && /^[1-9][0-9]*$/u.test(start));
        try { assert.notEqual(await processStart(pid), start, 'the exact original process lifetime remains live'); }
        catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
      };
      const mcpContext: Omit<InstalledMcpContext, 'endpointIds' | 'responder' | 'modelResponder' | 'assertEndpointJoined'> = {
        workspaceRoot: recipe.workspace, cliqHome, uid: ledger.uid, gid: ledger.gid,
        model: { provider: 'openai-compatible', model, endpoint: { kind: 'registered', endpointRegistrationId: registration.endpointRegistrationId },
          modelCredentialGrantIds: [credentialId] }, guestToolchainManifestId: signed.guestToolchain.manifestId,
        send: sendMcp, nextId, readCas, download: readPublicArtifact, mark, assertOriginalProcessAbsent: absent,
        async assertWorkerFree(runId, cut) {
          assert.equal(cut.snapshot.run.id, runId); assert.equal(cut.snapshot.run.activeWorkerLaunchId, undefined);
          assert.deepEqual(canonicalJsonBytes(cut.snapshot.run.budgetReserved),
            canonicalJsonBytes({ modelTokens: 0, costMicros: 0, toolCalls: 0, repairAttempts: 0 }));
          const observed = inspectInstalledWorkerLaunchIds(recipe.stateRoot, ledger.uid, runId);
          for (const launchId of observed.launchIds) {
            const retired = inspectInstalledMcpWorkerRetirementHistory(recipe.stateRoot, ledger.uid, { runId, launchId });
            assert.match(retired.processStartToken, /^linux-proc-start-ticks:[1-9][0-9]*$/u);
            await absent(retired.pid, retired.processStartToken.slice('linux-proc-start-ticks:'.length));
          }
          const after = inspectInstalledWorkerLaunchIds(recipe.stateRoot, ledger.uid, runId);
          assert.equal(after.databaseIdentity, observed.databaseIdentity); assert.deepEqual(after.launchIds, observed.launchIds);
        },
        async assertVerifierEvidence(cut, expectedFiles) {
          const sessionCut = accepted(await sendMcp({ protocolVersion: 1, method: 'session.get', sessionId: cut.snapshot.run.sessionId }), 'session.get');
          const evidence = await assertInstalledVerifierOutcome({ cut, sessionCut, readCas, principalId: principal,
            caseKind: 'required_pass', expectedFiles,
            readOwnerHistory: async (observe?: (stage: InstalledOwnerHistoryReadStage) => void) => (await waitForInstalledOwnerHistory(recipe.stateRoot, Date.now() + 1000, observe)).owners });
          for (const retired of evidence.retirementIdentities) await assertVerifierProcessesAbsent(retired);
        },
        async assertDeliveryEvidence(cut, sourceCut, files) {
          const sessionCut = accepted(await sendMcp({ protocolVersion: 1, method: 'session.get', sessionId: cut.snapshot.run.sessionId }), 'session.get');
          const evidence = await assertInstalledDeliveryOutcome({ cut, sessionCut, sourceCut, sourceResultRef: sourceCut.snapshot.run.resultRef,
            kind: 'publish', expectedFiles: [...files].map(([path, text]) => ({ path, text })), readRetainedArtifact: readCas,
            readOwnerHistory: async (observe?: (stage: InstalledOwnerHistoryReadStage) => void) => (await waitForInstalledOwnerHistory(recipe.stateRoot, Date.now() + 1000, observe)).owners });
          assert.equal(evidence.directPolicyOnly, true);
          for (const retired of evidence.verifierRetirementIdentities) await assertVerifierProcessesAbsent(retired);
          if (evidence.publicationWorkerRetirement) {
            const retired = inspectInstalledWorkerRetirementHistory(recipe.stateRoot, ledger.uid, { runId: cut.snapshot.run.id,
              launchId: evidence.publicationWorkerRetirement.launchId, retirement: evidence.publicationWorkerRetirement });
            await absent(retired.pid, retired.processStartToken.slice('linux-proc-start-ticks:'.length));
          }
        },
        reconnect: async () => { assert(client); await client.close(); client = await persistentClient(); },
        restart: async () => {
          assert(services && client && inspectionClient);
          const prior = show(services.supervisorUnit);
          const history = (await waitForInstalledOwnerHistory(recipe.stateRoot, Date.now() + 1_000)).owners;
          await client.close(); client = undefined; await inspectionClient.close(); inspectionClient = undefined;
          const stoppedAt = performance.now(); assert.equal(command('/usr/bin/systemctl', ['--user', 'stop', services.supervisorUnit]).status, 0);
          assert(performance.now() - stoppedAt <= 2000, 'the actual MCP Supervisor must stop and join within two seconds');
          const stopped = show(services.supervisorUnit); assert.equal(stopped.MainPID, '0'); assert.equal(stopped.Result, 'success');
          const by = Date.now() + 30_000; assert.equal(command('/usr/bin/systemctl', ['--user', 'start', services.supervisorUnit]).status, 0);
          const successor = show(services.supervisorUnit); assert.notEqual(successor.InvocationID, prior.InvocationID);
          assert.notEqual(successor.MainPID, prior.MainPID); await selectedSupervisor(services.supervisorUnit, successor, installedImage, by);
          client = await persistentClient(); inspectionClient = await persistentClient();
          const owners = await waitForInstalledOwnerHistory(recipe.stateRoot, by);
          assert.equal(owners.owners.length, history.length + 1); assert.equal(owners.owners.at(-2)!.terminalReason, 'graceful_release');
          assert.equal(owners.owners.at(-1)!.state, 'active'); assert.equal(owners.owners.at(-1)!.runtimeBundleRef, bundleDigest);
          assert.equal(show(services.keeperUnit).MainPID, keeperBefore.MainPID);
          assert.deepEqual(await readFile(path.join(recipe.stateRoot, 'runtime/keeper.ready')), keeperReady);
        } };
      const crashAfterRefusedStatus = async (probe: InstalledMcpRecoveryBirthSelector) => {
        assert(services && client && inspectionClient);
        const unit = services.supervisorUnit, prior = show(unit), pid = Number(prior.MainPID);
        const start = probe.originalSupervisor.processStartToken.slice('linux-proc-start-ticks:'.length);
        assert.match(probe.originalSupervisor.processStartToken, /^linux-proc-start-ticks:[1-9][0-9]*$/u);
        assert.equal(pid, probe.originalSupervisor.pid);
        const deadline = Date.parse(probe.probeDeadlineAt), observedBy = Math.min(Date.now() + 10_000, deadline);
        const history = (await waitForInstalledOwnerHistory(recipe.stateRoot, observedBy)).owners, originalOwner = history.at(-1);
        assert(originalOwner?.state === 'active');
        assert.equal(originalOwner.ownerEpoch, probe.originalStateOwnerEpoch);
        assert.equal(originalOwner.supervisorInstanceId, probe.originalSupervisorInstanceId);
        const supervisorEntry = signed.bundle.entries.find(entry => entry.role === 'supervisor');
        assert(supervisorEntry?.executable && mcpBirthDecoder);
        const original = await qualifyInstalledOwnerProcess({ stateRoot: recipe.stateRoot, uid: ledger.uid, pid, selectedImage: installedImage,
          imageDigest: supervisorEntry.digest }, originalOwner, {});
        assert.equal(original.processStartToken, probe.originalSupervisor.processStartToken);
        const observeBirth = await prepareInstalledMcpRecoveryBirthObserver({ stateRoot: recipe.stateRoot, uid: ledger.uid,
          decoderImage: mcpBirthDecoder.image, decoderDigest: mcpBirthDecoder.digest, decoderBytes: mcpBirthDecoder.byteCount });
        let proof: Awaited<ReturnType<typeof observeBirth>>;
        for (;;) {
          assert(Date.now() < observedBy, 'the exact original refused-output retirement was not observed before its deadline');
          const checked = await observeBirth(probe);
          if (checked) {
            const controller = checked.lifecycle.controller, token = controller.processStartToken.slice('linux-proc-start-ticks:'.length);
            assert.match(controller.processStartToken, /^linux-proc-start-ticks:[1-9][0-9]*$/u);
            try { if (await processStart(controller.pid) !== token) { proof = checked; break; } }
            catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; proof = checked; break; }
          }
          await delay(20);
        }
        assert(proof);
        const socket = await lstat(path.join(recipe.stateRoot, 'runtime/control-v1.sock'), { bigint: true });
        assert(socket.isSocket() && socket.uid === BigInt(ledger.uid));
        await client.close(); client = undefined; await inspectionClient.close(); inspectionClient = undefined;
        assert.equal(await fixtureProcess(pid, ledger.uid), start);
        const sameUnit = show(unit); assert.equal(sameUnit.MainPID, prior.MainPID); assert.equal(sameUnit.InvocationID, prior.InvocationID);
        const killedAt = Date.now();
        assert(killedAt < deadline, 'the original nonce closed before its intended actual process exit');
        assert.equal(command('/usr/bin/systemctl', ['--user', 'kill', '--kill-who=main', '--signal=SIGKILL', unit]).status, 0);
        const by = killedAt + 30_000;
        let successor: Record<string, string>;
        for (;;) {
          successor = show(unit);
          if (successor.MainPID !== '0' && successor.MainPID !== prior.MainPID && successor.InvocationID !== prior.InvocationID &&
              successor.ExecMainPID === successor.MainPID && successor.ActiveState === 'active' && successor.SubState === 'running') break;
          assert(Date.now() < by, 'the original systemd recovery did not start the real successor'); await delay(50);
        }
        await absent(pid, start);
        assert(Date.now() < deadline, 'actual original owner death was not independently observed before the nonce deadline');
        await selectedSupervisor(unit, successor, installedImage, by, socket);
        client = await persistentClient(); inspectionClient = await persistentClient();
        const owners = await waitForInstalledOwnerHistory(recipe.stateRoot, by), newOwner = owners.owners.at(-1);
        assert.equal(owners.owners.length, history.length + 1);
        assert.equal(owners.owners.at(-2)!.terminalReason, 'superseded_after_owner_death');
        assert(newOwner?.state === 'active'); assert.equal(newOwner.ownerEpoch, originalOwner.ownerEpoch + 1);
        assert.equal(newOwner.runtimeBundleRef, bundleDigest);
        assert.equal(show(services.keeperUnit).MainPID, keeperBefore.MainPID);
        assert.deepEqual(await readFile(path.join(recipe.stateRoot, 'runtime/keeper.ready')), keeperReady);
        return { birthDigest: proof.birthDigest, killedAt, originalStateOwnerEpoch: originalOwner.ownerEpoch,
          successorStateOwnerEpoch: newOwner.ownerEpoch, successorSupervisorInstanceId: newOwner.supervisorInstanceId };
      };
      report.mcp = mcpRecoveryJourney
        ? await runInstalledMcpRecoveryCases({ ...mcpContext, runtimeBundleId: bundleDigest, modelResponder: mcpRecoveryModelResponder,
          httpEndpointRegistrationId: mcpRecoveryHttpEndpointId, httpResponder: mcpRecoveryHttpResponder,
          userReplayOnly: mcpStatusUserReplay, crashAfterRefusedStatus })
        : journeyKind === 'mcp-stdio'
        ? await runInstalledMcpStdioCases({ ...mcpContext, runtimeBundleId: bundleDigest, modelResponder: mcpStdioModelResponder })
        : await runInstalledMcpCases({ ...mcpContext, endpointIds: mcpEndpointIds, responder: mcpHandler.responder,
          modelResponder: mcpModelResponder, assertEndpointJoined: (kind, deadlineAt) => mcpHandler.waitForCaseJoined(kind, deadlineAt) });
      report.cases = report.mcp.cases;
      assert.equal(postCount, mcpStatusUserReplay ? 1 : mcpRecoveryJourney ? INSTALLED_MCP_RECOVERY_MODEL_POSTS : journeyKind === 'mcp-stdio' ? INSTALLED_MCP_STDIO_MODEL_POSTS : 11);
      assert.equal(acceptedTcp, postCount + mcpHandler.posts() + mcpRecoveryHttpResponder.posts());
      assert.equal(acceptedTls, acceptedTcp); mcpHandler.assertJoined(); mcpRecoveryHttpResponder.assertJoined(); assert(!responderFailure);
    } else if (journeyKind === 'permission') {
      const controls = new Map<string, { request: Record<string, any>; response: Record<string, any> }>();
      const permission: InstalledPermissionEvidence = { controls,
        readRecord: selector => inspectInstalledPermissionRecord(recipe.stateRoot, ledger.uid, selector),
        readOwnerHistory: async observe => (await waitForInstalledOwnerHistory(recipe.stateRoot, Date.now() + 1000, observe)).owners };
      const sendPermission = async (frame: Record<string, any>, timeout = 30000) => {
        assert(client); const response = await client.send(frame, timeout); recordRefusal(response, frame.method);
        if (response.ok && typeof frame.requestId === 'string') {
          const prior = controls.get(frame.requestId);
          if (prior) { assert.deepEqual(prior.request, frame); assert.deepEqual(prior.response, response); }
          else controls.set(frame.requestId, { request: frame, response });
        }
        return response;
      };
      const workersRetired = async (runId: string, cut: Record<string, any>) => {
        assert.equal(cut.snapshot.run.id, runId); assert.equal(cut.snapshot.run.activeWorkerLaunchId, undefined);
        assert.deepEqual(canonicalJsonBytes(cut.snapshot.run.budgetReserved),
          canonicalJsonBytes({ modelTokens: 0, costMicros: 0, toolCalls: 0, repairAttempts: 0 }));
        const latest = new Map<string, Record<string, any>>();
        for (const row of cut.journal) latest.set(`${row.opId}:${row.attempt}`, row);
        assert([...latest.values()].every(row => row.phase === 'completed' || row.phase === 'failed'));
        const observed = inspectInstalledWorkerLaunchIds(recipe.stateRoot, ledger.uid, runId);
        for (const launchId of observed.launchIds) {
          const retired = inspectInstalledWorkerRetirementHistory(recipe.stateRoot, ledger.uid, { runId, launchId });
          try { assert.notEqual('linux-proc-start-ticks:' + await processStart(retired.pid), retired.processStartToken); }
          catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
        }
        const after = inspectInstalledWorkerLaunchIds(recipe.stateRoot, ledger.uid, runId);
        assert.equal(after.databaseIdentity, observed.databaseIdentity); assert.deepEqual(after.launchIds, observed.launchIds);
      };
      report.permission = await runInstalledPermissionCases({ workspaceRoot: recipe.workspace, cliqHome, uid: ledger.uid, gid: ledger.gid,
        model: { provider: 'openai-compatible', model, endpoint: { kind: 'registered', endpointRegistrationId: registration.endpointRegistrationId },
          modelCredentialGrantIds: [credentialId] }, guestToolchainManifestId: signed.guestToolchain.manifestId,
        send: sendPermission, nextId, readCas, download: readPublicArtifact, mark, responder: permissionResponder,
        assertWorkerFree: workersRetired,
        async assertVerifierEvidence(cut, kind, expectedFiles) {
          const sessionCut = accepted(await sendPermission({ protocolVersion: 1, method: 'session.get', sessionId: cut.snapshot.run.sessionId }), 'session.get');
          const proof = await assertInstalledVerifierOutcome({ cut, sessionCut, readCas, permission, principalId: principal, expectedFiles,
            caseKind: kind === 'template_retry' ? 'required_timeout' : kind === 'default_repair' || kind === 'template_repair' ? 'required_repair' : 'required_pass',
            readOwnerHistory: permission.readOwnerHistory });
          for (const retired of proof.retirementIdentities) await assertVerifierProcessesAbsent(retired);
        },
        async assertDeliveryEvidence(cut, sourceCut, files, local) {
          const sessionCut = accepted(await sendPermission({ protocolVersion: 1, method: 'session.get', sessionId: cut.snapshot.run.sessionId }), 'session.get');
          const proof = await assertInstalledDeliveryOutcome({ cut, sessionCut, sourceCut, sourceResultRef: sourceCut.snapshot.run.resultRef,
            kind: local ? 'merge' : 'publish', expectedFiles: [...files].map(([path, text]) => ({ path, text })),
            permission, readRetainedArtifact: readCas, readOwnerHistory: permission.readOwnerHistory });
          assert.equal(proof.directPolicyOnly, false);
          for (const retired of proof.verifierRetirementIdentities) await assertVerifierProcessesAbsent(retired);
          if (proof.publicationWorkerRetirement) {
            const retired = inspectInstalledWorkerRetirementHistory(recipe.stateRoot, ledger.uid, { runId: cut.snapshot.run.id,
              launchId: proof.publicationWorkerRetirement.launchId, retirement: proof.publicationWorkerRetirement });
            try { assert.notEqual('linux-proc-start-ticks:' + await processStart(retired.pid), retired.processStartToken); }
            catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
          }
        },
        async assertConsumedDeliveryGrant(cut, grantId) {
          await assertInstalledUnusedDeliveryGrant({ evidence: permission, cut, grantId, principalId: principal,
            object: async ref => { const bytes = await readCas(ref), value = parseJsonStrict(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
              assert(canonicalJsonBytes(value).equals(bytes)); return value; } });
        },
        reconnect: async () => { assert(client); await client.close(); client = await persistentClient(); },
        restart: async () => {
          assert(services && client && inspectionClient); const prior = show(services.supervisorUnit), priorOwners = inspectInstalledOwnerHistory(recipe.stateRoot).owners;
          await client.close(); client = undefined; await inspectionClient.close(); inspectionClient = undefined;
          const stoppedAt = performance.now(); assert.equal(command('/usr/bin/systemctl', ['--user', 'stop', services.supervisorUnit]).status, 0);
          assert(performance.now() - stoppedAt <= 2000, 'the real worker-free Supervisor stop must meet two seconds');
          const stopped = show(services.supervisorUnit); assert.equal(stopped.MainPID, '0'); assert.equal(stopped.Result, 'success');
          const by = Date.now() + 30000; assert.equal(command('/usr/bin/systemctl', ['--user', 'start', services.supervisorUnit]).status, 0);
          const successor = show(services.supervisorUnit); assert.notEqual(successor.InvocationID, prior.InvocationID);
          assert.notEqual(successor.MainPID, prior.MainPID); await selectedSupervisor(services.supervisorUnit, successor, installedImage, by);
          client = await persistentClient(); inspectionClient = await persistentClient();
          const owners = await waitForInstalledOwnerHistory(recipe.stateRoot, by);
          assert.equal(owners.owners.length, priorOwners.length + 1); assert.equal(owners.owners.at(-2)!.terminalReason, 'graceful_release');
          assert.equal(owners.owners.at(-1)!.state, 'active'); assert.equal(owners.owners.at(-1)!.runtimeBundleRef, bundleDigest);
          assert.equal(show(services.keeperUnit).MainPID, keeperBefore.MainPID);
          assert.deepEqual(await readFile(path.join(recipe.stateRoot, 'runtime/keeper.ready')), keeperReady);
        } });
      report.cases = report.permission.cases;
      assert.equal(postCount, 20); assert.equal(acceptedTcp, postCount); assert.equal(acceptedTls, postCount); assert(!responderFailure);
    } else if (pr532) {
      mark('pr532_workspace');
      const workspace = path.join(recipe.workspace, 'pr532');
      await mkdir(workspace, { mode: 0o700 }); await chown(workspace, ledger.uid, ledger.gid);
      const archive = spawnSync('/usr/bin/git', ['archive', PR532_BASE], { cwd: repository, env: environment,
        timeout: 10_000, maxBuffer: 8 * 1024 * 1024 });
      assert.equal(archive.status, 0);
      const staged = spawnSync('/usr/sbin/runuser', [...prefix, '/usr/bin/tar', '-xf', '-', '-C', workspace], {
        input: archive.stdout, env: environment, timeout: 30_000, maxBuffer: 65_536 });
      assert.equal(staged.status, 0);
      const testBytes = readGitBlob(PR532_CHECK_SOURCE, PR532_CHECK), originalBytes = readGitBlob(PR532_BASE, PR532_FILE);
      const lockBytes = readGitBlob(PR532_BASE, 'package-lock.json');
      assert((await readFile(path.join(workspace, PR532_FILE))).equals(originalBytes));
      const checkPath = path.join(workspace, PR532_CHECK);
      await writeFile(checkPath, testBytes); await chown(checkPath, ledger.uid, ledger.gid);
      const git = (...args: string[]) => {
        const selected = spawnSync('/usr/sbin/runuser', [...prefix, '/usr/bin/git', '-C', workspace, ...args],
          { env: environment, timeout: 30_000, maxBuffer: 65_536 });
        assert.equal(selected.status, 0); return selected.stdout.toString('utf8');
      };
      git('init', '-q', '-b', 'main'); git('add', '--all'); git('-c', 'user.name=Cliq preview', '-c', 'user.email=preview@example.invalid',
        'commit', '-qm', 'Original source with unchanged regression check');
      // Match a normal fresh clone. Sending a newly synthesized repository
      // with hundreds of loose objects adds unrelated native snapshot I/O.
      const gitHead = git('rev-parse', 'HEAD');
      git('repack', '-a', '-d', '-q');
      assert.equal(git('rev-parse', 'HEAD'), gitHead);
      assert.match(git('count-objects', '-v'), /^count: 0$/m);
      // The disposable fixture owner explicitly trusts this one staged tree.
      // Git and ignore-rule reads still require their separately minted grants.
      const workspaceId = sha256Bytes(Buffer.from(workspace));
      const trustDirectory = path.join(cliqHome, 'workspaces', workspaceId);
      await mkdir(trustDirectory, { recursive: true, mode: 0o700 });
      for (const directory of [path.dirname(trustDirectory), trustDirectory]) await chown(directory, ledger.uid, ledger.gid);
      const trust = path.join(trustDirectory, 'trust.json');
      await writeFile(trust, canonicalJsonBytes({ version: 1, workspaceId, workspaceRealPath: workspace,
        decision: 'trusted', decidedAt: new Date().toISOString() }), { flag: 'wx', mode: 0o600 });
      await chown(trust, ledger.uid, ledger.gid);
      const { session } = (await send(request({ protocolVersion: 1, method: 'session.create', requestId: nextId(),
        admissionKey: randomBytes(32).toString('base64url'), workspacePath: workspace }), 'session.create', 30_000)).snapshot;
      const identity = parseJsonStrict((await readCas(session.workspaceIdentityRef)).toString('utf8')) as Record<string, unknown>;
      assert(typeof identity.identityDigest === 'string' && typeof identity.repositoryIdentityRef === 'string');
      const authorizeGitSource = async () => {
        const target = { sessionId: session.id, expectedWorkspaceIdentityDigest: identity.identityDigest };
        const authorize = async (decision: unknown, targetKind: 'source_git_inspection' | 'read_scope') => {
          const { grant } = await send(request({ protocolVersion: 1, method: 'authorization.create', requestId: nextId(), decision }),
            'authorization.create', 30_000);
          assert.equal(grant.state, 'active'); assert.equal(grant.targetKind, targetKind); return grant.grantId as string;
        };
        const sourceInspectionGrantId = await authorize({ kind: 'source_git_inspection', purpose: 'source_inspection', target: {
          ...target, scope: 'in_root_git_metadata_and_objects', recipe: 'cliq-source-git-inspection-v1',
          retention: 'ephemeral_raw_reachable_only', resourceCeiling: DEFAULT_SANDBOX_RESOURCES } }, 'source_git_inspection');
        const ignoreReadGrantIds = [];
        for (const rule of ['.gitignore', '.git/info/exclude']) {
          await lstat(path.join(workspace, rule));
          ignoreReadGrantIds.push(await authorize({ kind: 'read_scope', purpose: 'source',
            target: { ...target, path: rule, scope: 'entry' } }, 'read_scope'));
        }
        return { sourceInspectionGrantId, ignoreReadGrantIds };
      };
      const observationCost = { diagnosticOnly: true, settledRunGetReads: 0, clientWaitMs: 0 };
      report.pr532ObservationCost = observationCost;
      report.pr532Preview = await runInstalledPr532Journey({ workspace, sessionId: session.id, alias: dailyAlias, originalBytes, testBytes, lockBytes,
        ...(options.provider ? { modelRequestCostMicros: calculateModelCostMicros(
          options.provider.definition.requestTokenCeiling, options.provider.definition.prices) } : {}),
        budgets: options.provider?.budgets ?? { wallTimeMs: PR532_RUN_WALL_TIME_MS, modelTokens: 20_000_000, costMicros: 5_000_000,
          toolCalls: 37, repairAttempts: 2, childDepth: 0, childConcurrency: 1 } }, {
        command: argv => dailyCommand(argv, argv[0] === 'run' ? 90_000 : 30_000),
        send: async (request, timeoutMs) => {
          assert(client); const started = performance.now();
          try { return await client.send(request, timeoutMs); }
          finally { if (request.method === 'run.get') {
            observationCost.settledRunGetReads++;
            observationCost.clientWaitMs += Math.round(performance.now() - started);
          } }
        },
        artifact: readPublicArtifact, retained: readCas, authorizeGitSource,
        dependencyFailure: value => { report.pr532DependencyFailure = value; },
        verifierObservation: value => { report.pr532VerifierObservation = value; },
        runtimeFailure: value => { report.pr532RuntimeFailure = value; },
        toolActivity: value => { report.pr532ToolActivity = value; },
        controlRefusal: value => { report.pr532ControlRefusal = value; },
        reconnect: async () => { assert(client); await client.close(); client = await persistentClient(); }, mark,
        progress: ({ snapshot: { run }, highWaterJournalSeq, highWaterItemSeq, journal }) => {
          report.pr532Progress = { runId: run.id, status: run.status, nextStep: run.nextStep, waitingReason: run.waitingReason,
            terminalReason: run.terminalReason, highWaterJournalSeq, highWaterItemSeq,
            budgetConsumed: run.budgetConsumed, budgetReserved: run.budgetReserved,
            wallTimeMs: Date.parse(run.deadlineAt) - Date.parse(run.createdAt),
            journal: journal.map(({ seq, opKind, phase, target, timestamp }) => ({ seq, opKind, phase, target,
              elapsedMs: Date.parse(timestamp) - Date.parse(run.createdAt) })) };
        },
        verifyHost: async expected => {
          assert((await readFile(path.join(workspace, PR532_FILE))).equals(expected));
          assert((await readFile(checkPath)).equals(testBytes));
          assert((await readFile(path.join(workspace, 'package-lock.json'))).equals(lockBytes));
          assert.equal(git('--no-optional-locks', 'status', '--porcelain=v1'), expected.equals(originalBytes) ? '' : ` M ${PR532_FILE}\n`);
        },
      });
      assert(options.provider ? report.pr532Preview.modelCostMicros > 0 : postCount === 7 && acceptedTcp === 7 && acceptedTls === 7);
      if (!options.provider) assert.equal(report.pr532Preview.toolCalls, 37);
      assert(!responderFailure);
      report.pr532Preview.realModelUsed = options.provider !== undefined;
      report.normalCliWorkflowComplete = true; report.protocolWorkflowComplete = true;
    } else if (options.provider || dailyJourney) {
      const workspace = path.join(recipe.workspace, dailyJourney ? 'daily' : 'provider');
      await mkdir(workspace, { mode: 0o700 }); await chown(workspace, ledger.uid, ledger.gid);
      for (const [name, bytes] of Object.entries(PROVIDER_JOURNEY_FILES)) {
        const filename = path.join(workspace, name);
        await writeFile(filename, bytes, { flag: 'wx', mode: 0o644 }); await chown(filename, ledger.uid, ledger.gid);
      }
      if (!dailyJourney) {
      const workspaceId = sha256Bytes(Buffer.from(workspace)), directory = path.join(cliqHome, 'workspaces', workspaceId);
      await mkdir(directory, { recursive: true, mode: 0o700 });
      for (const filename of [path.dirname(directory), directory]) await chown(filename, ledger.uid, ledger.gid);
      const trust = path.join(directory, 'trust.json');
      await writeFile(trust, canonicalJsonBytes({ version: 1, workspaceId, workspaceRealPath: workspace,
        decision: 'trusted', decidedAt: new Date().toISOString() }), { flag: 'wx', mode: 0o600 }); await chown(trust, ledger.uid, ledger.gid);
      }
      const observeFile = async (name: 'math.mjs' | 'check.test.mjs') => {
        const filename = path.join(workspace, name), held = await open(filename, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
        try {
          const before = await held.stat({ bigint: true });
          assert(before.isFile() && before.uid === BigInt(ledger.uid) && before.nlink === 1n && before.size <= 1_048_576n);
          const bytes = await held.readFile(), after = await held.stat({ bigint: true }), named = await lstat(filename, { bigint: true });
          for (const field of imageFields) { assert.equal(before[field], after[field]); assert.equal(after[field], named[field]); }
          assert.equal(BigInt(bytes.length), before.size); scanBytes(bytes); return bytes;
        } finally { await held.close(); }
      };
      const inspectedToolResults = new Set<string>();
      const retainedObject = async (ref: string) => {
        const bytes = await readCas(ref), value = parseJsonStrict(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
        assert(canonicalJsonBytes(value).equals(bytes)); return value;
      };
      const workflowContext: InstalledProviderJourneyContext = {
        send: async (body: import('../../../src/control/v1.js').InstalledControlRequestV1, timeout: number) => {
          assert(client); const response = await client.send(body, timeout);
          if (options.provider && body.method === 'run.get' && response.ok && response.result?.method === 'run.get') {
            for (const row of response.result.journal) {
              if (row.opKind !== 'tool' || row.phase !== 'completed' || !row.resultRef || inspectedToolResults.has(row.resultRef)) continue;
              if (inspectedToolResults.size >= 100) break;
              inspectedToolResults.add(row.resultRef);
              const diagnostics: unknown[] = report.providerToolDiagnostics ??= [];
              try {
                const observed = await retainedObject(row.resultRef) as Record<string, unknown>;
                const capture = typeof observed.captureRef === 'string' ? await retainedObject(observed.captureRef) : undefined;
                diagnostics.push(providerToolDiagnostic(row, observed, capture));
              } catch { diagnostics.push({ seq: row.seq, kind: 'unavailable' }); }
            }
          }
          return response;
        },
        artifact: async (ref: string, options: { maxBytes: number; signal?: AbortSignal }) => {
          options.signal?.throwIfAborted(); const bytes = await readPublicArtifact(ref);
          options.signal?.throwIfAborted(); assert(bytes.length <= options.maxBytes); return bytes;
        },
        reconnect: async () => { assert(client); await client.close(); client = undefined; client = await persistentClient(); },
        observeWorkspace: async () => ({ paths: await readdir(workspace), math: await observeFile('math.mjs'), test: await observeFile('check.test.mjs') }),
        review: (detail: import('../../../src/client/details.js').ClientDetail) => {
          scanBytes(Buffer.from(detail.text)); report.reviewedResultRef = detail.artifactRef;
          report.reviewedResultText = detail.text;
        }, mark,
        verifySource: async (cut, sessionCut, finalMath) => {
          const after = options.provider ? new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(finalMath)
            : 'export function add(a, b) {\n  return a + b;\n}\n';
          assert(Buffer.from(after).equals(finalMath), 'the final private math bytes must retain their complete UTF-8 identity');
          const proof = await assertInstalledVerifierOutcome({ cut, sessionCut, readCas,
            caseKind: options.provider ? 'required_provider' : 'required_repair', principalId: principal,
            expectedFiles: [{ path: 'check.test.mjs', before: PROVIDER_JOURNEY_FILES['check.test.mjs'], after: PROVIDER_JOURNEY_FILES['check.test.mjs'] },
              { path: 'math.mjs', before: PROVIDER_JOURNEY_FILES['math.mjs'], after }],
            readOwnerHistory: async (observe?: (stage: InstalledOwnerHistoryReadStage) => void) => (await waitForInstalledOwnerHistory(recipe.stateRoot, Date.now() + 1000, observe)).owners });
          if (!options.provider) assert.equal(proof.retirementIdentities.length, 2);
          assert.equal(proof.retirementIdentities.length, proof.verifierAttemptCount);
          for (const retirement of proof.retirementIdentities) await assertVerifierProcessesAbsent(retirement);
          return proof;
        },
      };
      if (dailyJourney) {
        report.providerWorkflow = await runInstalledDailyProviderJourney({ workspacePath: workspace,
          model: { provider: 'openai-compatible', model: options.provider?.definition.model ?? model }, modelAlias: dailyAlias,
          providerKind: options.provider ? 'real_provider' : 'owned_https',
          budgets: options.provider?.budgets ?? { wallTimeMs: 300_000, modelTokens: 20_000_000, costMicros: 5_000_000, toolCalls: 16, repairAttempts: 1, childDepth: 0, childConcurrency: 1 },
          endpointIdentityDigest: signed.modelAuthority.endpoint.endpointIdentityDigest }, { ...workflowContext,
          command: dailyCommand });
        if (!options.provider) { assert.equal(postCount, 4); assert.equal(acceptedTcp, 4); assert.equal(acceptedTls, 4); }
        assert.deepEqual(report.normalCliCommands.map((value: { command: string }) => value.command), ['setup', 'models', 'run', 'result', 'apply']);
        assert(!responderFailure); report.normalCliWorkflowComplete = true;
      } else {
      assert(options.provider);
      report.providerWorkflow = await runInstalledProviderJourney({ workspacePath: workspace,
        model: { provider: 'openai-compatible', model: options.provider.definition.model,
          endpoint: { kind: 'registered', endpointRegistrationId: registration.endpointRegistrationId }, modelCredentialGrantIds: [credentialId] },
        budgets: options.provider.budgets, guestToolchainManifestId: signed.guestToolchain.manifestId,
        endpointIdentityDigest: signed.modelAuthority.endpoint.endpointIdentityDigest }, workflowContext);
      }
      report.protocolWorkflowComplete = true;
    } else {
    const createSource = async (sourceKind: SourceCaseKind) => {
      assert(client && signed.guestToolchain);
      const kind = sourceBehavior(sourceKind);
      const stoppedTools = sourceKind === 'ordinary_tools_cancel' || sourceKind === 'ordinary_tools_restart';
      const toolsCase = sourceKind === 'ordinary_tools' || stoppedTools;
      mark(sourceKind);
      assert(!responderFailure);
      const workspace = path.join(recipe.workspace, sourceKind); await mkdir(workspace, { mode: 0o700 }); await chown(workspace, ledger.uid, ledger.gid);
      const expected = stoppedTools ? beforeText : kind === 'required_pass' ? afterText : kind === 'required_repair' ? fixedText : beforeText;
      let check = kind === 'required_timeout'
        ? "import test from 'node:test'; test('owned timeout',async()=>{await new Promise(resolve=>setTimeout(resolve,60000));});\n"
        : "import test from 'node:test'; import assert from 'node:assert/strict'; import {readFile} from 'node:fs/promises';\n" +
          "test('owned exact private bytes',async()=>assert.equal(await readFile(new URL('./example.txt',import.meta.url),'utf8')," +
          JSON.stringify(kind === 'advisory_failure' ? 'this advisory assertion must fail\n' : expected) + "));\n";
      if (sourceKind === 'delivery_cancel') check += "import {existsSync} from 'node:fs';\n" +
        "test('owned delivery cancellation trigger',async()=>{if(existsSync(new URL('./cancel.flag',import.meta.url)))await new Promise(resolve=>setTimeout(resolve,60000));});\n";
      const files = [{ path: 'check.test.mjs', before: check, after: check }, { path: 'example.txt', before: beforeText, after: expected }];
      const gitFiles = new Map<string, Readonly<{ bytes: Buffer; identity: Record<string, string> }>>();
      const expectedGit = sourceKind === 'ordinary_git' || sourceKind === 'delivery_git' || sourceKind === 'delivery_git_merge';
      if (expectedGit) {
        files.push({ path: 'a', before: 'before\n', after: 'before\n' }, { path: '.gitignore', before: 'a\n*.ignored\n', after: 'a\n*.ignored\n' });
        const data = preparingGitNativeInputData('a'.repeat(64), DEFAULT_SANDBOX_RESOURCES);
        const packHash = data[2].subarray(-20).toString('hex');
        for (const name of ['.git', '.git/objects', '.git/objects/pack', '.git/refs', '.git/refs/heads']) {
          const directory = path.join(workspace, name); await mkdir(directory, { mode: 0o700 }); await chown(directory, ledger.uid, ledger.gid);
        }
        const entries = new Map([['.git/HEAD', Buffer.from('ref: refs/heads/main\n')],
          ['.git/config', Buffer.from('[core]\nrepositoryformatversion = 0\nfilemode = true\nbare = false\n')],
          ['.git/index', data[1]], [`.git/objects/pack/pack-${packHash}.pack`, data[2]], [`.git/objects/pack/pack-${packHash}.idx`, data[3]],
          ['hidden.ignored', Buffer.from('owned ignored source bytes must never enter SourceManifest\n')]]);
        for (const [name, bytes] of entries) {
          const filename = path.join(workspace, name); await writeFile(filename, bytes, { flag: 'wx', mode: 0o600 }); await chown(filename, ledger.uid, ledger.gid);
          gitFiles.set(name, Object.freeze({ bytes, identity: sourceMetadata(await lstat(filename, { bigint: true })) }));
        }
      }
      const sourceIdentity = new Map<string, Record<string, string>>();
      for (const entry of files) {
        const filename = path.join(workspace, entry.path); await writeFile(filename, entry.before, { flag: 'wx', mode: 0o644 });
        await chown(filename, ledger.uid, ledger.gid); sourceIdentity.set(entry.path, sourceMetadata(await lstat(filename, { bigint: true })));
      }
      const removeMutableSkillSources = sourceKind === 'ordinary_tools'
        ? await createInstalledSkillSources(ledger.home, workspace, ledger.uid, ledger.gid) : undefined;
      const workspaceId = sha256Bytes(Buffer.from(workspace)), trustDirectory = path.join(cliqHome, 'workspaces', workspaceId);
      await mkdir(trustDirectory, { recursive: true, mode: 0o700 });
      for (const directory of [path.dirname(trustDirectory), trustDirectory]) await chown(directory, ledger.uid, ledger.gid);
      const trust = path.join(trustDirectory, 'trust.json');
      await writeFile(trust, canonicalJsonBytes({ version: 1, workspaceId, workspaceRealPath: workspace,
        decision: 'trusted', decidedAt: new Date().toISOString() }), { flag: 'wx', mode: 0o600 }); await chown(trust, ledger.uid, ledger.gid);
      const session = (await send(request({ protocolVersion: 1, method: 'session.create', requestId: nextId(),
        admissionKey: randomBytes(32).toString('base64url'), workspacePath: workspace, name: 'Installed ' + kind }), 'session.create', 30000)).snapshot.session;
      assert.equal(session.contextRevision, 1); assert.equal(session.latestItemSeq, 0);
      let inspectionGrantId: string | undefined, ignoreGrantId: string | undefined;
      if (expectedGit) {
        const workspaceIdentity = parseJsonStrict((await readCas(session.workspaceIdentityRef)).toString('utf8')) as Record<string, any>;
        assert(workspaceIdentity.repositoryIdentityRef); assert(workspaceIdentity.repositoryIdentityDigest);
        const inspection = await send(request({ protocolVersion: 1, method: 'authorization.create', requestId: nextId(), decision: {
          kind: 'source_git_inspection', purpose: 'source_inspection', target: { sessionId: session.id,
            expectedWorkspaceIdentityDigest: workspaceIdentity.identityDigest, scope: 'in_root_git_metadata_and_objects',
            recipe: 'cliq-source-git-inspection-v1', retention: 'ephemeral_raw_reachable_only', resourceCeiling: DEFAULT_SANDBOX_RESOURCES } } }), 'authorization.create', 30000);
        assert.equal(inspection.grant.state, 'active'); assert.equal(inspection.grant.targetKind, 'source_git_inspection'); inspectionGrantId = inspection.grant.grantId;
        const ignore = await send(request({ protocolVersion: 1, method: 'authorization.create', requestId: nextId(), decision: {
          kind: 'read_scope', purpose: 'source', target: { sessionId: session.id, expectedWorkspaceIdentityDigest: workspaceIdentity.identityDigest,
            path: '.gitignore', scope: 'entry' } } }), 'authorization.create', 30000);
        assert.equal(ignore.grant.state, 'active'); assert.equal(ignore.grant.targetKind, 'read_scope'); ignoreGrantId = ignore.grant.grantId;
      }
      const authorization: VerifierIdentityCreateRequest = request({ protocolVersion: 1, method: 'authorization.create', requestId: nextId(), decision: {
        kind: 'execution_identity_read', purpose: 'verifier', target: { kind: 'guest_toolchain',
          guestToolchainManifestId: signed.guestToolchain.manifestId, toolId: 'node' } } });
      const grant: AuthorizationGrantSummaryV1 | undefined = toolsCase ? undefined : (await send(authorization, 'authorization.create', 30000)).grant;
      if (grant) { assert.equal(grant.state, 'active'); assert.equal(grant.targetKind, 'execution_identity_read');
        assert.equal(grant.purpose, 'verifier'); assert.equal(grant.useCount, 0); }
      const submit: Record<string, unknown> = request({ protocolVersion: 1, method: 'run.submit', requestId: nextId(),
        admissionKey: randomBytes(32).toString('base64url'), sessionId: session.id, expectedContextRevision: session.contextRevision,
        workspacePath: workspace, objective: 'Owned installed verifier case: ' + sourceKind + '. Make only the specified example.txt edit; retain all verifier files.',
        model: { provider: 'openai-compatible', model, endpoint: { kind: 'registered', endpointRegistrationId: registration.endpointRegistrationId },
          modelCredentialGrantIds: [credentialId] }, policyMode: sourceKind === 'ordinary_tools' ? 'default' : 'yolo',
        budgets: { wallTimeMs: 300000, modelTokens: 2000000, costMicros: 10000000, toolCalls: 1000,
          repairAttempts: kind === 'required_repair' ? 1 : 0, childDepth: 0, childConcurrency: 1 },
        verifiers: toolsCase ? [] : [{ id: 'node-tests', version: '1', required: kind !== 'advisory_failure',
          executable: { kind: 'toolchain', toolId: 'node' },
          argv: ['--test', '--test-concurrency=1', 'check.test.mjs'].map(value => ({ kind: 'non_secret_literal', value })),
          cwd: '.', env: {}, writableEphemeralPaths: [], identityReadGrantId: grant!.grantId,
          timeoutMs: kind === 'required_timeout' ? 1000 : 10000, retries: kind === 'required_timeout' ? 1 : 0, outputLimitBytes: 65536 }],
        dependency: { mode: 'none' }, sourceIncludes: sourceKind === 'ordinary_tools' ? [{ path: 'example.txt', scope: 'entry' }] : [],
        sourceExcludes: sourceKind === 'ordinary_tools' ? [{ path: '.cliq/skills', scope: 'subtree' }] : [],
        registeredMcpServerIds: [], skillIds: sourceKind === 'ordinary_tools' ? installedSkillIds() : [],
        ...(inspectionGrantId ? { sourceInspectionGrantId: inspectionGrantId, ignoreReadGrantIds: [ignoreGrantId!] } : {}),
        allowUnverified: toolsCase || kind === 'advisory_failure' });
      const admission: Response = await client.send(submit, 30000);
      const admitted: Record<string, any> = accepted(admission, 'run.submit').snapshot.run;
      await removeMutableSkillSources?.();
      let finalModelResponseSent: (() => void) | undefined;
      let finalModelResponse = sourceKind.startsWith('delivery_')
        ? new Promise<void>(resolve => { finalModelResponseSent = resolve; }) : undefined;
      activeCases.set(sourceKind, { runId: admitted.id, posts: 0, identities: [], finalModelResponseSent });
      const by = Date.now() + 90000;
      const controls = { approvals: 0, denials: 0, inputReplies: 0, restarted: false, replayed: false, staleRefused: false };
      let readParent: InstalledWorkerIdentityInspection | undefined;
      let executingBash: InstalledBashProcesses | undefined, bashObservationBy: number | undefined, bashPhysicallyJoined = false;
      let scriptLeaseRenewed = false;
      let readParentAttempts = 0, readParentSuperseded = 0;
      let cut: Record<string, any>;
      const observationStarted = performance.now();
      let observationCount = 0, observationReadMs = 0, observationYieldMs = 0;
      const noteObservation = () => {
        try {
          report.sourceObservationWork = { diagnosticOnly: true, caseKind: sourceKind,
            observations: observationCount, readMs: Math.floor(observationReadMs), yieldMs: Math.floor(observationYieldMs),
            elapsedMs: Math.floor(performance.now() - observationStarted), deadlineMs: 90000 };
        } catch { /* Observation cannot change the original execution or deadline. */ }
      };
      const checkDeadline = () => {
        try {
          assert(Date.now() < by, 'actual candidate/verifier/result did not reach terminal within its fixed 90-second qualification window');
        } catch (original) {
          try { report.runProgressAtTerminalDeadline = projectInstalledRunProgress({ caseKind: sourceKind, cut,
            postCount: activeCases.get(sourceKind)!.posts }); }
          catch { /* Optional fixed-data diagnosis cannot replace the original deadline failure. */ }
          throw original;
        }
      };
      for (;;) {
        const reading = performance.now();
        cut = await send({ protocolVersion: 1, method: 'run.get', runId: admitted.id }, 'run.get');
        const readElapsed = performance.now() - reading;
        observationCount++; observationReadMs += readElapsed; noteObservation();
        checkDeadline();
        assert(!responderFailure, 'owned responder must not refuse the literal expected request');
        if (['succeeded', 'completed_unverified', 'failed', 'cancelled'].includes(cut.snapshot.run.status)) break;
        if (toolsCase) {
          const run = cut.snapshot.run;
          if (!stoppedTools && !readParent && run.activeWorkerLaunchId) {
            const completedReads = cut.journal.filter((entry: any) => entry.opKind === 'tool' && entry.phase === 'completed').length;
            if (completedReads >= 2 && completedReads < 14) {
              assert(client); readParentAttempts++;
              try {
                const observed = inspectInstalledWorkerIdentity(recipe.stateRoot, { uid: ledger.uid, runId: run.id,
                  launchId: run.activeWorkerLaunchId, leaseEpoch: run.leaseEpoch, runRevision: run.revision,
                  supervisorInstanceId: client.supervisorInstanceId, deadlineAt: run.deadlineAt });
                assert.equal('linux-proc-start-ticks:' + await fixtureProcess(observed.pid, ledger.uid), observed.processStartToken);
                readParent = observed;
              } catch (error) {
                if (!(error instanceof InstalledWorkerIdentityObservationSupersededError)) throw error;
                readParentSuperseded++;
              }
              report.readParentObservation = { diagnosticOnly: true, attempts: readParentAttempts, superseded: readParentSuperseded };
              // A superseded read supplies no identity. The existing loop must
              // obtain another real cut within the unchanged original bound.
              checkDeadline();
            }
          }
          if (stoppedTools && !bashPhysicallyJoined && run.status === 'running' && run.activeWorkerLaunchId) {
            if (cut.journal.some((entry: any) => entry.opKind === 'tool' && entry.phase === 'dispatch_claimed')) {
              bashObservationBy ??= performance.now() + Math.min(15000, by - Date.now());
              assert(performance.now() < bashObservationBy, 'real Bash and its non-adapter child must be observed under the original bounded cut');
              assert(client);
              const supervisorInstanceId = client.supervisorInstanceId;
              executingBash = await observeInstalledBash({ stateRoot: recipe.stateRoot, uid: ledger.uid, cut,
                guest: signed.guestToolchain.manifest, supervisorInstanceId,
                deadline: bashObservationBy, readCas, processIdentity: fixtureProcess });
              if (executingBash) {
                const currentServices = services; assert(currentServices);
                if (sourceKind === 'ordinary_tools_restart') {
                  const expectedLease = { uid: ledger.uid, runId: run.id, launchId: run.activeWorkerLaunchId, leaseEpoch: run.leaseEpoch,
                    runRevision: run.revision, supervisorInstanceId, deadlineAt: run.deadlineAt };
                  const original = activeCases.get(sourceKind)!;
                  const originalLease = original.initialScriptLease;
                  assert(originalLease); assert.equal(original.initialScriptWorker, executingBash.parent.launchId);
                  while (Date.now() <= Date.parse(originalLease.leaseExpiresAt)) {
                    assert(Date.now() < by, 'script lease proof remains inside the original 90-second case bound'); await delay(100);
                  }
                  const continuedLease = inspectInstalledWorkerLease(recipe.stateRoot, expectedLease);
                  assertInstalledWorkerLeaseRenewed(originalLease, continuedLease, run.deadlineAt);
                  assert.equal(await fixtureProcess(executingBash.bash.pid, ledger.uid), executingBash.bash.processStartToken);
                  assert.equal(await fixtureProcess(executingBash.child.pid, ledger.uid, executingBash.bash.pid), executingBash.child.processStartToken);
                  scriptLeaseRenewed = true;
                  assert(client);
                  await client.close(); client = undefined; await inspectionClient!.close(); inspectionClient = undefined;
                }
                const stopStarted = performance.now(), originalUnit = show(currentServices.supervisorUnit);
                if (sourceKind === 'ordinary_tools_cancel') {
                  assert(client);
                  const frame = request({ protocolVersion: 1, method: 'run.cancel', requestId: nextId(), runId: run.id, expectedRevision: run.revision });
                  const reply = await client.send(frame); accepted(reply, 'run.cancel'); assert.deepEqual(await client.send(frame), reply);
                } else assert.equal(command('/usr/bin/systemctl', ['--user', 'stop', currentServices.supervisorUnit]).status, 0);
                for (;;) {
                  let alive = false;
                  for (const original of [executingBash.bash, executingBash.child]) {
                    try { if (await processStart(original.pid) === original.processStartToken) alive = true; }
                    catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
                  }
                  assert(performance.now() - stopStarted <= 2000, 'real Bash cancellation and output/resource retirement must meet two seconds');
                  if (!alive) break; await delay(10);
                }
                bashPhysicallyJoined = true;
                if (sourceKind === 'ordinary_tools_restart') {
                  const restartBy = Date.now() + 30000;
                  assert.equal(command('/usr/bin/systemctl', ['--user', 'start', currentServices.supervisorUnit]).status, 0);
                  const successor = show(currentServices.supervisorUnit); assert.notEqual(successor.InvocationID, originalUnit.InvocationID);
                  await selectedSupervisor(currentServices.supervisorUnit, successor, installedImage, restartBy);
                  client = await persistentClient(); inspectionClient = await persistentClient();
                  assert.equal(show(currentServices.keeperUnit).MainPID, keeperBefore.MainPID);
                  assert.deepEqual(await readFile(path.join(recipe.stateRoot, 'runtime/keeper.ready')), keeperReady);
                }
              }
            }
          }
          if (run.status === 'waiting' && (run.waitingReason === 'approval' || run.waitingReason === 'input')) {
            assert(client);
            assert.equal(run.activeWorkerLaunchId, undefined, 'interactive waits must hold no execution worker');
            const wait = parseJsonStrict((await readCas(run.waitingOnRef)).toString('utf8')) as any;
            assert.equal(wait.runId, run.id); assert.equal(wait.kind, run.waitingReason);
            if (run.waitingReason === 'approval') {
              assert.equal(wait.subject.kind, 'tool_call'); assert((stoppedTools ? [0] : [15, 16, 17]).includes(wait.subject.callIndex));
              if (wait.subject.callIndex === 15) {
                await client.close(); client = await persistentClient();
                assert.deepEqual(await send({ protocolVersion: 1, method: 'run.get', runId: run.id }, 'run.get'), cut);
                const stale = await client.send(request({ protocolVersion: 1, method: 'run.approve', requestId: nextId(), runId: run.id,
                  expectedRevision: run.revision - 1, waitingOnRef: run.waitingOnRef, decision: 'allow', ttlMs: 30000 }));
                assert.equal(stale.ok, false); assert.equal(stale.error?.code, 'REVISION_CONFLICT');
              }
              const decision = wait.subject.callIndex === 17 ? 'deny' : 'allow';
              const frame = request({ protocolVersion: 1, method: 'run.approve', requestId: nextId(), runId: run.id,
                expectedRevision: run.revision, waitingOnRef: run.waitingOnRef, decision, ...(decision === 'allow' ? { ttlMs: 30000 } : {}) });
              const reply = await client.send(frame); accepted(reply, 'run.approve');
              assert.deepEqual(await client.send(frame), reply); controls.replayed = true;
              if (decision === 'allow') controls.approvals++; else controls.denials++;
            } else {
              assert.equal(controls.inputReplies, 0); assert.equal(controls.restarted, false);
              const currentServices = services; assert(currentServices);
              await client.close(); client = undefined; await inspectionClient!.close(); inspectionClient = undefined;
              const prior = show(currentServices.supervisorUnit), stoppedAt = performance.now();
              assert.equal(command('/usr/bin/systemctl', ['--user', 'stop', currentServices.supervisorUnit]).status, 0);
              assert(performance.now() - stoppedAt <= 2000, 'worker-free input shutdown must meet the original two-second bound');
              assert.equal(show(currentServices.supervisorUnit).MainPID, '0');
              const restartBy = Date.now() + 30000;
              assert.equal(command('/usr/bin/systemctl', ['--user', 'start', currentServices.supervisorUnit]).status, 0);
              const successor = show(currentServices.supervisorUnit); assert.notEqual(successor.InvocationID, prior.InvocationID);
              await selectedSupervisor(currentServices.supervisorUnit, successor, installedImage, restartBy);
              client = await persistentClient(); inspectionClient = await persistentClient();
              const resumed = await send({ protocolVersion: 1, method: 'run.get', runId: run.id }, 'run.get'); assert.deepEqual(resumed, cut);
              assert.equal(show(currentServices.keeperUnit).MainPID, keeperBefore.MainPID);
              assert.deepEqual(await readFile(path.join(recipe.stateRoot, 'runtime/keeper.ready')), keeperReady); controls.restarted = true;
              const foreign = await client.send(request({ protocolVersion: 1, method: 'run.input', requestId: nextId(), runId: run.id,
                expectedRevision: run.revision, waitingOnRef: 'a'.repeat(64), input: { kind: 'text', value: 'owned installed reply' } }));
              assert.equal(foreign.ok, false); assert.equal(foreign.error?.code, 'INVALID_REQUEST');
              assert.deepEqual(await send({ protocolVersion: 1, method: 'run.get', runId: run.id }, 'run.get'), cut);
              const stale = await client.send(request({ protocolVersion: 1, method: 'run.input', requestId: nextId(), runId: run.id,
                expectedRevision: run.revision - 1, waitingOnRef: run.waitingOnRef, input: { kind: 'text', value: 'owned installed reply' } }));
              assert.equal(stale.ok, false); assert.equal(stale.error?.code, 'REVISION_CONFLICT'); controls.staleRefused = true;
              const frame = request({ protocolVersion: 1, method: 'run.input', requestId: nextId(), runId: run.id,
                expectedRevision: run.revision, waitingOnRef: run.waitingOnRef, input: { kind: 'text', value: 'owned installed reply' } });
              const reply = await client.send(frame); accepted(reply, 'run.input'); assert.deepEqual(await client.send(frame), reply);
              controls.inputReplies++;
            }
          }
        }
        checkDeadline();
        // Every ordinary completion observer must leave room for the real
        // producer: authenticated reads fully revalidate the current install.
        // Only precise cancellation/restart probes need the original cadence.
        const pause = sourceKind === 'ordinary_tools_restart' || sourceKind === 'ordinary_tools_cancel'
          ? 50 : Math.min(5000, Math.max(250, 2 * readElapsed));
        const yielding = performance.now();
        const remaining = Math.max(0, by - Date.now());
        if (finalModelResponse) {
          // Delivery source Runs have no interactive waits. The owned endpoint
          // already checks the final turn before sending its real response.
          // Yield to that producer instead of repeatedly rehashing the signed
          // installation; the original terminal read and deadline still apply.
          const timer = new AbortController();
          try { await Promise.race([finalModelResponse, delay(remaining, undefined, { signal: timer.signal })]); }
          finally { timer.abort(); }
          finalModelResponse = undefined;
        } else await delay(Math.min(pause, remaining));
        observationYieldMs += performance.now() - yielding; noteObservation();
      }
      const sessionCut = await send({ protocolVersion: 1, method: 'session.get', sessionId: session.id }, 'session.get');
      let originalReadRetirement: ReturnType<typeof inspectInstalledWorkerRetirement> | undefined;
      if (sourceKind === 'ordinary_tools') {
        assert(readParent, 'the actual parent must be observed alive after two independent read completions');
        originalReadRetirement = inspectInstalledWorkerRetirement(recipe.stateRoot, ledger.uid, readParent);
        try { assert.notEqual('linux-proc-start-ticks:' + await processStart(readParent.pid), readParent.processStartToken); }
        catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
      }
      const toolProof = sourceKind === 'ordinary_tools' ? await assertInstalledToolsOutcome({ cut, sessionCut, readCas, calls: installedToolsAndSkillsCalls(beforeText, afterText),
        observedReadParent: originalReadRetirement!, originalHostFile: sourceIdentity.get('example.txt')!, controls }) : undefined;
      const skillProof = sourceKind === 'ordinary_tools' ? await assertInstalledSkillsOutcome({ cut, readCas }) : undefined;
      const stopProof = stoppedTools ? await (async () => {
        assert(executingBash && bashPhysicallyJoined);
        const retirement = inspectInstalledWorkerRetirement(recipe.stateRoot, ledger.uid, executingBash.parent);
        try { assert.notEqual('linux-proc-start-ticks:' + await processStart(retirement.pid), retirement.processStartToken); }
        catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
        return assertInstalledBashStopped({ cut, readCas, mode: sourceKind === 'ordinary_tools_cancel' ? 'user_cancel' : 'supervisor_restart',
          original: executingBash, physicallyJoinedWithinTwoSeconds: true, leaseContinuedPastOriginalExpiry: scriptLeaseRenewed });
      })() : undefined;
      const proof = toolsCase ? undefined : await assertInstalledVerifierOutcome({ cut, sessionCut, readCas, caseKind: kind, expectedFiles: files, principalId: principal,
        ...(expectedGit ? { expectedGit: true as const } : {}),
        readOwnerHistory: async (observe?: (stage: InstalledOwnerHistoryReadStage) => void) => (await waitForInstalledOwnerHistory(recipe.stateRoot, Date.now() + 1000, observe)).owners });
      const queries = await resultQueries(cut);
      if (proof) {
        assert.equal(proof.retirementIdentities.length, kind === 'required_repair' || kind === 'required_timeout' ? 2 : 1);
        for (const retirement of proof.retirementIdentities) await assertVerifierProcessesAbsent(retirement);
      }
      const active = activeCases.get(sourceKind)!;
      assert.equal(active.posts, sourceKind === 'ordinary_tools_cancel' ? 1 : kind === 'required_pass' ? 2 : kind === 'required_repair' ? 4 : 1);
      const executedToolCount = stoppedTools ? 1 : toolsCase ? 17 : sourceKind === 'ordinary_git' ? 2 : kind === 'required_pass' ? 1 : kind === 'required_repair' ? 2 : 0;
      const verifierCount = toolsCase ? 0 : kind === 'required_repair' || kind === 'required_timeout' ? 2 : 1;
      const claims = cut.journal.filter((entry: any) => entry.phase === 'dispatch_claimed');
      assert.equal(claims.filter((entry: any) => entry.opKind === 'model').length, active.posts);
      assert.equal(claims.filter((entry: any) => entry.opKind === 'tool').length, executedToolCount);
      assert.equal(claims.filter((entry: any) => entry.opKind === 'verifier').length, verifierCount);
      const localSkillReads = sourceKind === 'ordinary_tools' ? 3 : 0;
      assert.equal(claims.filter((entry: any) => entry.opKind === 'skill_resource').length, localSkillReads);
      assert.equal(claims.length, active.posts + executedToolCount + verifierCount + localSkillReads);
      assert.equal(canonicalSha256(cut.snapshot.run.budgetConsumed), canonicalSha256({ modelTokens: active.posts * 36864,
        costMicros: 0, toolCalls: executedToolCount + verifierCount + localSkillReads, repairAttempts: kind === 'required_repair' ? 1 : 0 }));
      assert.equal(canonicalSha256(cut.snapshot.run.budgetReserved), canonicalSha256({ modelTokens: 0, costMicros: 0, toolCalls: 0, repairAttempts: 0 }));
      assert.equal(active.identities.length, sourceKind === 'ordinary_tools_cancel' ? 0 : kind === 'required_repair' ? 2 : 1);
      const retirements = active.identities.map(identity => inspectInstalledWorkerRetirement(recipe.stateRoot, ledger.uid, identity));
      // The original active identity was independently observed before the
      // actual final model response, then real native sealed retirement read.
      for (const identity of retirements) {
        try { assert.notEqual('linux-proc-start-ticks:' + await processStart(identity.pid), identity.processStartToken); }
        catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
      }
      if (grant) {
        const revocation = request({ protocolVersion: 1, method: 'authorization.revoke', requestId: nextId(), grantId: grant.grantId });
        const consumed = await send(revocation, 'authorization.revoke'); assert.equal(consumed.disposition, 'already_consumed');
        assert.equal(consumed.grant.state, 'consumed'); assert.equal(consumed.grant.useCount, 1);
      }
      assert(client);
      const replay = await client.send(submit, 30000);
      recordRefusal(replay, 'run.submit');
      assert.deepEqual(replay, admission);
      assert.deepEqual(await send({ protocolVersion: 1, method: 'run.get', runId: admitted.id }, 'run.get'), cut);
      const cancellation = await client.send(request({ protocolVersion: 1, method: 'run.cancel', requestId: nextId(),
        runId: admitted.id, expectedRevision: cut.snapshot.run.revision }));
      assert.equal(cancellation.ok, false); assert.equal(cancellation.error?.code, 'RUN_TERMINAL');
      assert.deepEqual(await send({ protocolVersion: 1, method: 'run.get', runId: admitted.id }, 'run.get'), cut);
      assert.deepEqual(await send({ protocolVersion: 1, method: 'session.get', sessionId: session.id }, 'session.get'), sessionCut);
      for (const file of files) {
        assert.deepEqual(sourceMetadata(await lstat(path.join(workspace, file.path), { bigint: true })), sourceIdentity.get(file.path));
        assert.equal(await readFile(path.join(workspace, file.path), 'utf8'), file.before);
      }
      for (const [name, original] of gitFiles) {
        assert.deepEqual(sourceMetadata(await lstat(path.join(workspace, name), { bigint: true })), original.identity);
        assert.deepEqual(await readFile(path.join(workspace, name)), original.bytes);
      }
      const completedSource = { kind, cut, sessionCut, submit, admission, resultQueries: queries, files, workspace, sourceIdentity,
        ...(expectedGit ? { expectedGit: true as const, gitFiles } : {}) };
      completed.push(completedSource);
      report.cases.push({ kind: sourceKind, qualified: true, runId: admitted.id, resultRef: cut.snapshot.run.resultRef ?? null,
        posts: active.posts, actualOriginalWorkersRetired: retirements.length,
        exactVerifierProcessLifetimesIndependentlyAbsent: proof !== undefined, ...(proof ? { proof } : toolProof ? { toolProof, skillProof } : { stopProof }) });
      return completedSource;
    };
    if (journeyKind === 'builtin-node-probe') {
      await createSource('ordinary_git');
      assert.equal(postCount, 2); assert.equal(acceptedTcp, postCount); assert.equal(acceptedTls, postCount); assert(!responderFailure);
      assert.equal(originalPublicResultBytes.size, 2);
    } else if (journeyKind === 'verifier') {
    for (const kind of cases) await createSource(kind);
    assert.equal(postCount, 10); assert.equal(acceptedTcp, postCount); assert.equal(acceptedTls, postCount); assert(!responderFailure);
    assert.equal(originalPublicResultBytes.size, 8, 'all four successful Runs must download their own result and diff');
    mark('fresh_client_reconnect_and_actual_restart');
    await client.close(); client = await persistentClient();
    for (const entry of completed) {
      assert.deepEqual(await send({ protocolVersion: 1, method: 'run.get', runId: entry.cut.snapshot.run.id }, 'run.get'), entry.cut);
      assert.deepEqual(await client.send(entry.submit, 30000), entry.admission);
      assert.deepEqual(await resultQueries(entry.cut), entry.resultQueries);
    }
    await client.close(); client = undefined; await inspectionClient.close(); inspectionClient = undefined;
    assert.equal(command('/usr/bin/systemctl', ['--user', 'restart', services.supervisorUnit]).status, 0);
    const afterRestart = show(services.supervisorUnit), restartBy = Date.now() + 30000;
    assert.notEqual(afterRestart.InvocationID, supervisorBefore.InvocationID); assert.notEqual(afterRestart.MainPID, supervisorBefore.MainPID);
    await selectedSupervisor(services.supervisorUnit, afterRestart, installedImage, restartBy);
    client = await persistentClient();
    for (const entry of completed) {
      const cut = await send({ protocolVersion: 1, method: 'run.get', runId: entry.cut.snapshot.run.id }, 'run.get');
      const sessionCut = await send({ protocolVersion: 1, method: 'session.get', sessionId: entry.cut.snapshot.run.sessionId }, 'session.get');
      assert.deepEqual(cut, entry.cut); assert.deepEqual(sessionCut, entry.sessionCut);
      assert.deepEqual(await client.send(entry.submit, 30000), entry.admission);
      assert.deepEqual(await resultQueries(cut), entry.resultQueries);
      await assertInstalledVerifierOutcome({ cut, sessionCut, readCas, caseKind: entry.kind, expectedFiles: entry.files, principalId: principal,
        ...(entry.expectedGit ? { expectedGit: true as const } : {}),
        readOwnerHistory: async (observe?: (stage: InstalledOwnerHistoryReadStage) => void) => (await waitForInstalledOwnerHistory(recipe.stateRoot, Date.now() + 1000, observe)).owners });
      for (const file of entry.files) {
        assert.deepEqual(sourceMetadata(await lstat(path.join(entry.workspace, file.path), { bigint: true })), entry.sourceIdentity.get(file.path));
        assert.equal(await readFile(path.join(entry.workspace, file.path), 'utf8'), file.before);
      }
      for (const [name, original] of entry.gitFiles ?? []) {
        assert.deepEqual(sourceMetadata(await lstat(path.join(entry.workspace, name), { bigint: true })), original.identity);
        assert.deepEqual(await readFile(path.join(entry.workspace, name)), original.bytes);
      }
    }
    const ownerHistory = inspectInstalledOwnerHistory(recipe.stateRoot);
    assert.equal(ownerHistory.owners.length, 2); assert.equal(ownerHistory.owners[0]!.state, 'terminal');
    assert.equal(ownerHistory.owners[0]!.terminalReason, 'graceful_release'); assert.equal(ownerHistory.owners[1]!.state, 'active');
    assert.equal(ownerHistory.owners[1]!.runtimeBundleRef, bundleDigest);
    assert.equal(show(services.keeperUnit).MainPID, keeperBefore.MainPID);
    assert.deepEqual(await readFile(path.join(recipe.stateRoot, 'runtime/keeper.ready')), keeperReady);
    assert.equal(postCount, 10); assert.equal(acceptedTcp, postCount); assert.equal(acceptedTls, postCount); assert(!responderFailure);
    report.reconnectAndRestart = { qualified: true, sameKeeper: true, sameTerminalRunAndSession: true, noRedispatch: true,
      exactOriginalAdmissionReplay: true, sourceFilesAndIdentitiesUnchanged: true, gracefulOriginalOwnerReleased: true,
      committedResultAndDiffDescriptorsPreserved: true, liveAndFailedNeverExposeCandidateAsResult: true };
    if (storeFailureDiagnostics) {
      // The next case runs in this successor. Bind its actual live image and
      // owner before admission; the initial process cannot explain its later
      // Stop. Missing evidence stays unavailable, never reconstructed on exit.
      storeFailureBinding = undefined; storeBindingFailureStage = undefined;
      try {
        const entry = signed.bundle.entries.find(entry => entry.role === 'supervisor'); assert(entry);
        const pid = Number(afterRestart.MainPID);
        const actual = await qualifyInstalledOwnerProcess({ stateRoot: recipe.stateRoot, uid: ledger.uid,
          pid, selectedImage: installedImage, imageDigest: entry.digest }, ownerHistory.owners[1]!, {});
        assert.equal('linux-proc-start-ticks:' + await fixtureProcess(pid, ledger.uid), actual.processStartToken);
        const same = show(services.supervisorUnit);
        assert.equal(same.MainPID, afterRestart.MainPID); assert.equal(same.InvocationID, afterRestart.InvocationID);
        storeFailureBinding = Object.freeze({ pid, processStartToken: actual.processStartToken,
          invocationId: afterRestart.InvocationID!, windowOpenedAt: Date.now() });
      } catch { /* Optional diagnosis cannot replace the original campaign or Stop result. */ }
    }
    // Preserve the entire original five-case / ten-POST campaign and its
    // reconnect/restart assertions above before adding this complete vertical.
    inspectionClient = await persistentClient();
    await createSource('ordinary_tools');
    assert.equal(postCount, 12); assert.equal(acceptedTcp, postCount); assert.equal(acceptedTls, postCount); assert(!responderFailure);
    assert.equal(originalPublicResultBytes.size, 10);
    await createSource('ordinary_tools_restart');
    await createSource('ordinary_tools_cancel');
    assert.equal(postCount, 15); assert.equal(acceptedTcp, postCount); assert.equal(acceptedTls, postCount); assert(!responderFailure);
    assert.equal(originalPublicResultBytes.size, 12);
    ordinaryChildDownloadStage = true;
    // One uninterrupted campaign and one later secret corpus scan. Preserve
    // every original case/counter above, then qualify the ordinary child graph
    // through the same installed entry, client, endpoint and scheduler.
    for (const kind of INSTALLED_CHILD_CASES) {
      const proof = await runInstalledChildCase({ kind, responder: childResponder, readCas, send,
        sendFrame: async (body, timeout) => { assert(client); return client.send(body, timeout); }, request, nextId, mark,
        async submit(objective) {
          const workspace = path.join(recipe.workspace, kind); await mkdir(workspace, { mode: 0o700 }); await chown(workspace, ledger.uid, ledger.gid);
          const filename = path.join(workspace, 'example.txt'); await writeFile(filename, beforeText, { flag: 'wx', mode: 0o644 }); await chown(filename, ledger.uid, ledger.gid);
          const original = sourceMetadata(await lstat(filename, { bigint: true }));
          const workspaceId = sha256Bytes(Buffer.from(workspace)), directory = path.join(cliqHome, 'workspaces', workspaceId);
          await mkdir(directory, { recursive: true, mode: 0o700 });
          for (const name of [path.dirname(directory), directory]) await chown(name, ledger.uid, ledger.gid);
          const trust = path.join(directory, 'trust.json');
          await writeFile(trust, canonicalJsonBytes({ version: 1, workspaceId, workspaceRealPath: workspace,
            decision: 'trusted', decidedAt: new Date().toISOString() }), { flag: 'wx', mode: 0o600 }); await chown(trust, ledger.uid, ledger.gid);
          const session = (await send(request({ protocolVersion: 1, method: 'session.create', requestId: nextId(),
            admissionKey: randomBytes(32).toString('base64url'), workspacePath: workspace, name: 'Installed ordinary child ' + kind }), 'session.create', 30000)).snapshot.session;
          assert.equal(session.contextRevision, 1); assert.equal(session.latestItemSeq, 0);
          const submit = request({ protocolVersion: 1, method: 'run.submit', requestId: nextId(), admissionKey: randomBytes(32).toString('base64url'),
            sessionId: session.id, expectedContextRevision: 1, workspacePath: workspace, objective,
            model: { provider: 'openai-compatible', model, endpoint: { kind: 'registered', endpointRegistrationId: registration.endpointRegistrationId },
              modelCredentialGrantIds: [credentialId] }, policyMode: 'yolo',
            budgets: { wallTimeMs: 300000, modelTokens: 2000000, costMicros: 10000000, toolCalls: 1000,
              repairAttempts: 0, childDepth: 1, childConcurrency: 1 }, verifiers: [], dependency: { mode: 'none' },
            sourceIncludes: [], sourceExcludes: [], registeredMcpServerIds: [], skillIds: [], allowUnverified: true });
          assert(client); const response = await client.send(submit, 30000), admitted = accepted(response, 'run.submit');
          return { request: submit, response, run: admitted.snapshot.run, sessionId: session.id, hostIdentity: { filename, original } };
        },
        async restart(cuts, caseDeadline) {
          assert(services && client && inspectionClient);
          const prior = show(services.supervisorUnit);
          await client.close(); client = undefined; await inspectionClient.close(); inspectionClient = undefined;
          const stopping = performance.now(); assert.equal(command('/usr/bin/systemctl', ['--user', 'stop', services.supervisorUnit]).status, 0);
          assert(performance.now() - stopping <= 2000, 'parent and child worker-free wait shutdown must retain the original two-second bound');
          assert.equal(show(services.supervisorUnit).MainPID, '0');
          const restartBy = Math.min(caseDeadline, Date.now() + 30000);
          assert.equal(command('/usr/bin/systemctl', ['--user', 'start', services.supervisorUnit]).status, 0);
          const successor = show(services.supervisorUnit); assert.notEqual(successor.InvocationID, prior.InvocationID);
          await selectedSupervisor(services.supervisorUnit, successor, installedImage, restartBy);
          client = await persistentClient(); inspectionClient = await persistentClient();
          for (const cut of cuts) assert.deepEqual(await send({ protocolVersion: 1, method: 'run.get', runId: cut.snapshot.run.id }, 'run.get'), cut);
          assert.equal(show(services.keeperUnit).MainPID, keeperBefore.MainPID);
          assert.deepEqual(await readFile(path.join(recipe.stateRoot, 'runtime/keeper.ready')), keeperReady);
        },
        async inspectRetired(identity) {
          const retired = inspectInstalledWorkerRetirement(recipe.stateRoot, ledger.uid, identity);
          try { assert.notEqual('linux-proc-start-ticks:' + await processStart(identity.pid), identity.processStartToken); }
          catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
          return retired;
        },
        async download(cut) { await resultQueries(cut); },
        async assertHostUnchanged(value) {
          const original = value as { filename: string; original: Record<string, string> };
          assert.deepEqual(sourceMetadata(await lstat(original.filename, { bigint: true })), original.original);
          assert.equal(await readFile(original.filename, 'utf8'), beforeText);
        },
      });
      report.cases.push(proof);
    }
    assert.equal(postCount, 24); assert.equal(acceptedTcp, postCount); assert.equal(acceptedTls, postCount); assert(!responderFailure);
    assert.equal(ordinaryChildPublicDownloads, 4);
    assert.equal(originalPublicResultBytes.size, 15, 'the child and unchanged-fork parent independently download the same canonical diff');
    assert.equal(report.cases.length, 10);
    if (dependencyArchive) {
      assert(registryOrigin);
      const originalDownloadPrefix = [...originalPublicResultBytes];
      ordinaryChildDownloadStage = false; dependencyDownloadStage = true;
      mark('locked_node_dependencies');
      const dependencyProof = await runInstalledDependencyCases({ root: recipe.workspace, cliqHome, uid: ledger.uid, gid: ledger.gid,
        model, modelEndpointId: registration.endpointRegistrationId, modelCredentialId: credentialId,
        registryEndpointId, registryOrigin, archive: dependencyArchive, guestManifestId: signed.guestToolchain.manifestId, responder: dependencyResponder,
        request, nextId, readCas, send: (body, timeout) => { assert(client); return client.send(body, timeout); },
        async readPackage(ref, byteCount) {
          assert.match(ref, /^[0-9a-f]{64}$/u); assert.equal(byteCount, dependencyArchive.length);
          const filename = path.join(recipe.stateRoot, 'cas', ref), file = await open(filename, constants.O_RDONLY | constants.O_NOFOLLOW);
          const scan = scanner.openStream();
          try {
            const before = await file.stat({ bigint: true });
            assert(before.isFile() && before.nlink === 1n && before.uid === BigInt(ledger.uid) && before.size === BigInt(byteCount) && (before.mode & 0o7777n) === 0o400n);
            const bytes = Buffer.alloc(byteCount); let offset = 0;
            while (offset < bytes.length) {
              const result = await file.read(bytes, offset, Math.min(65536, bytes.length - offset), offset); assert(result.bytesRead > 0);
              scan.scan(bytes.subarray(offset, offset + result.bytesRead)); offset += result.bytesRead;
            }
            assert.equal((await file.read(Buffer.alloc(1), 0, 1, offset)).bytesRead, 0);
            const after = await file.stat({ bigint: true }), named = await lstat(filename, { bigint: true });
            for (const field of imageFields) { assert.equal(after[field], before[field]); assert.equal(named[field], before[field]); }
            assert.equal(sha256Bytes(bytes), ref); return bytes;
          } finally { scan.close(); await file.close(); }
        },
        download: async cut => { await resultQueries(cut); },
        async assertParentRetired(runId, launchId) {
          const retired = inspectInstalledWorkerRetirementHistory(recipe.stateRoot, ledger.uid, { runId, launchId });
          try { assert.notEqual('linux-proc-start-ticks:' + await processStart(retired.pid), retired.processStartToken); }
          catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
        } });
      assert.equal(ordinaryChildPublicDownloads, 4); assert.equal(dependencyPublicDownloads, 10);
      for (const [ref, bytes] of originalDownloadPrefix) assert(originalPublicResultBytes.get(ref)!.equals(bytes));
      report.dependency = { ...dependencyProof, publicArtifactDownloads: { additionalCompleteDownloads: dependencyPublicDownloads,
        originalPrefixUniqueObjects: originalDownloadPrefix.length, currentUniqueObjects: originalPublicResultBytes.size, originalPrefixPreserved: true } };
      assert.equal(registryGets, 4); assert.equal(dependencyResponder.posts, 8);
      assert.equal(postCount, 32); assert.equal(acceptedTcp, postCount); assert.equal(acceptedTls, postCount); assert(!responderFailure);
    }
    } else {
      const supported = client.hello.enabledFeatureIds.includes('run.apply') && client.hello.enabledFeatureIds.includes('run.approve');
      report.delivery = { diagnosticOnly: true, qualified: false, attemptStarted: false, capabilityAdvertised: supported,
        reason: supported ? 'not_yet_executed' : 'production_composition_not_advertised' };
      assert(supported,
        'the genuine production composition must advertise explicit Delivery before this campaign can run');
      const assertWorkerRetired = async (runId: string, launchId: string, publicationRetirement?: InstalledWorkerRetirementBinding,
        verifierParentRetirement?: InstalledVerifierParentRetirementBinding) => {
        assert(!(publicationRetirement && verifierParentRetirement));
        if (verifierParentRetirement) {
          assert.equal(verifierParentRetirement.runId, runId); assert.equal(verifierParentRetirement.evidence.closure.workerLaunchId, launchId);
        }
        const retired = verifierParentRetirement ? inspectInstalledVerifierParentRetirement(recipe.stateRoot, ledger.uid, verifierParentRetirement) :
          inspectInstalledWorkerRetirementHistory(recipe.stateRoot, ledger.uid,
            { runId, launchId, ...(publicationRetirement ? { retirement: publicationRetirement } : {}) });
        try { assert.notEqual('linux-proc-start-ticks:' + await processStart(retired.pid), retired.processStartToken); }
        catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
      };
      const assertArenaAbsent = async (birth: PublicationArenaBirthV1) => {
        const held: Awaited<ReturnType<typeof open>>[] = [];
        try {
          for (const component of [recipe.stateRoot, 'runtime', 'publications']) {
            const target = held.length ? `/proc/self/fd/${held.at(-1)!.fd}/${component}` : component;
            const directory = await open(target, constants.O_RDONLY | constants.O_DIRECTORY | constants.O_NOFOLLOW); held.push(directory);
            const info = await directory.stat({ bigint: true });
            assert(info.isDirectory() && info.uid === BigInt(ledger.uid) && (info.mode & 0o7777n) === 0o700n);
          }
          const parent = held.at(-1)!, identity = await parent.stat({ bigint: true });
          assert.equal(identity.dev.toString(), birth.parentIdentity.deviceId); assert.equal(identity.ino.toString(), birth.parentIdentity.fileId);
          const plan = decodeDeliveryPlan(parseJsonStrict(new TextDecoder('utf-8', { fatal: true }).decode(await readCas(birth.deliveryPlanRef))));
          assert.equal(plan.forwardOperations.length, 1); const operation = plan.forwardOperations[0]!;
          const locations = publicationEnvelopeLocations({ birth, operation }); assert.equal(locations.length, 2);
          assert(locations.every(location => location.kind === 'publication_arena' && location.arenaId === birth.arenaId));
          // Both fixed slots are children of this exact originally held
          // arena. Observing its absence entails their absence without
          // following or adopting a replacement arena or symlink.
          await assert.rejects(lstat(`/proc/self/fd/${parent.fd}/${birth.arenaId}`),
            (error: unknown) => (error as NodeJS.ErrnoException).code === 'ENOENT');
        } finally {
          const closes = await Promise.allSettled(held.reverse().map(directory => directory.close()));
          assert(closes.every(result => result.status === 'fulfilled'), 'the original arena observation descriptors must all join');
        }
      };
      // A failed attempt may already have real effects. Do not retain the
      // initial not-started marker as a claim that nothing executed.
      report.delivery = { ...report.delivery, attemptStarted: true, reason: 'in_progress' };
      report.delivery = await runInstalledDeliveryCases({
        createSource: kind => createSource(`delivery_${kind}`),
        onTerminalDeadline: (caseKind, cut) => {
          report.runProgressAtTerminalDeadline = projectInstalledRunProgress({ caseKind, cut, postCount });
          const id: unknown = cut.snapshot?.run?.id;
          if (typeof id === 'string' && /^[A-Za-z0-9_-]{43}$/u.test(id)) publicationDeadlineRunId = id;
        },
        send: async (body, timeout = 5000) => {
          assert(client); const response = await client.send(body, timeout);
          recordRefusal(response, body.method as string); return response;
        },
        nextId, readRetainedArtifact: readCas, downloadPublicArtifact: readPublicArtifact, uid: ledger.uid, gid: ledger.gid, mark,
        readOwnerHistory: async (observe?: (stage: InstalledOwnerHistoryReadStage) => void) => (await waitForInstalledOwnerHistory(recipe.stateRoot, Date.now() + 1000, observe)).owners,
        readParentRetirement: binding => inspectInstalledVerifierParentRetirement(recipe.stateRoot, ledger.uid, binding),
        assertVerifierProcessesAbsent,
        assertRunWorkersRetired: async (runId, observedLaunchIds, publicationRetirement, verifierParentRetirement) => {
          const selected = inspectInstalledWorkerLaunchIds(recipe.stateRoot, ledger.uid, runId);
          assert(observedLaunchIds.every(id => selected.launchIds.includes(id)));
          if (publicationRetirement === null) assert.equal(selected.launchIds.length, 0);
          else if (publicationRetirement) assert(selected.launchIds.includes(publicationRetirement.launchId));
          if (verifierParentRetirement) assert(selected.launchIds.includes(verifierParentRetirement.evidence.closure.workerLaunchId));
          for (const launchId of selected.launchIds) await assertWorkerRetired(runId, launchId,
            publicationRetirement?.launchId === launchId ? publicationRetirement : undefined,
            verifierParentRetirement?.evidence.closure.workerLaunchId === launchId ? verifierParentRetirement : undefined);
          const after = inspectInstalledWorkerLaunchIds(recipe.stateRoot, ledger.uid, runId);
          assert.equal(after.databaseIdentity, selected.databaseIdentity); assert.deepEqual(after.launchIds, selected.launchIds);
          return selected.launchIds.length;
        },
        reconnect: async () => { await client!.close(); client = await persistentClient(); },
        restart: async () => {
          await client!.close(); client = undefined; await inspectionClient!.close(); inspectionClient = undefined;
          assert.equal(command('/usr/bin/systemctl', ['--user', 'restart', services!.supervisorUnit]).status, 0);
          const after = show(services!.supervisorUnit), by = Date.now() + 30000;
          assert.notEqual(after.InvocationID, supervisorBefore.InvocationID); assert.notEqual(after.MainPID, supervisorBefore.MainPID);
          await selectedSupervisor(services!.supervisorUnit, after, installedImage, by);
          client = await persistentClient();
          const owners = await waitForInstalledOwnerHistory(recipe.stateRoot, by);
          assert.equal(owners.owners.length, 2); assert.equal(owners.owners[0]!.terminalReason, 'graceful_release');
          assert.equal(owners.owners[1]!.state, 'active'); assert.equal(owners.owners[1]!.runtimeBundleRef, bundleDigest);
          assert.equal(show(services!.keeperUnit).MainPID, keeperBefore.MainPID);
          assert.deepEqual(await readFile(path.join(recipe.stateRoot, 'runtime/keeper.ready')), keeperReady);
        },
        originalStop: async (source, operation) => {
          assert.equal(options.publicationRetirementStop, true);
          mark('delivery_original_publication_retirement_stop');
          const diagnostic: Record<string, unknown> = { diagnosticOnly: true, qualified: false, stage: 'observer_start',
            preciseInFlightPublicationStopQualified: false, latePublicationResultQualified: false,
            currentSealedMDirectoryPhysicalBytesQualified: false };
          report.publicationOriginalStop = diagnostic;
          const ownersBefore = inspectInstalledOwnerHistory(recipe.stateRoot).owners;
          assert.equal(ownersBefore.length, 2); const original = ownersBefore[1]!; assert.equal(original.state, 'active');
          const shown = show(services!.supervisorUnit), pid = Number(shown.MainPID), invocationId = shown.InvocationID!;
          assert.match(invocationId, /^[0-9a-f]{32}$/u); assert.equal(shown.TimeoutStopUSec, '2s');
          const supervisorEntry = signed.bundle.entries.find(entry => entry.role === 'supervisor'); assert(supervisorEntry);
          const supervisorDigest = supervisorEntry.digest;
          const actual = await qualifyInstalledOwnerProcess({ stateRoot: recipe.stateRoot, uid: ledger.uid,
            pid, selectedImage: installedImage, imageDigest: supervisorDigest }, original, {});
          const startTicks = actual.processStartToken.slice('linux-proc-start-ticks:'.length);
          const keeperPid = Number(keeperBefore.MainPID), keeperStart = await fixtureProcess(keeperPid, ledger.uid);
          const sameKeeper = async () => {
            assert.equal(show(services!.keeperUnit).MainPID, keeperBefore.MainPID);
            assert.equal(await fixtureProcess(keeperPid, ledger.uid), keeperStart);
            assert.deepEqual(await readFile(path.join(recipe.stateRoot, 'runtime/keeper.ready')), keeperReady);
          };
          await sameKeeper();
          const image = await lstat(installedImage, { bigint: true });
          const observer = startPublicationRetirementStopObserver({ executable: recipe.publicationObserver, prefix, cwd: ledger.home, env: environment,
            stateRoot: recipe.stateRoot, pid, uid: ledger.uid, startTicks, imageDigest: supervisorDigest,
            imageDevice: image.dev.toString(), imageInode: image.ino.toString(), imageSize: image.size.toString(), scan: scanBytes });
          let failure: unknown;
          try {
            await bounded(observer.ready, 30000, 'actual publication retirement-stop observer did not arm its original watch');
            // The fixture owner restores only its original known input before
            // the extra admission. No new model call or source Run is added.
            for (const file of source.files.filter(file => file.path === 'example.txt')) {
              const target = path.join(source.workspace, file.path), held = await open(target, constants.O_WRONLY | constants.O_NOFOLLOW);
              try { const before = await held.stat(); assert(before.isFile() && before.uid === ledger.uid && before.nlink === 1);
                await held.truncate(0); await held.writeFile(file.before); await held.sync(); }
              finally { await held.close(); }
            }
            const admitted = await operation.apply(), by = Date.now() + 90000;
            diagnostic.stage = 'original_claim'; diagnostic.runId = admitted.runId;
            let claimed: ReturnType<typeof inspectInstalledPublicationClaim>;
            for (;;) {
              claimed = inspectInstalledPublicationClaim(recipe.stateRoot, ledger.uid, admitted.runId);
              if (claimed) break;
              assert(Date.now() < by, 'the original stop publication claim was not observed within its fixed window'); await delay(0);
            }
            assert.equal(claimed.originalReceiptCommitted, false); assert.equal(claimed.journal.length, 2);
            assert.equal(claimed.claim.supervisorInstanceId, original.supervisorInstanceId);
            assert.equal(claimed.claim.stateOwnerEpoch, 2);
            // This is a genuine complete public read before the only arm, not
            // a prefix reconstructed from the eventual successful result.
            const beforeCut = await operation.capture(admitted.runId);
            assert.equal(beforeCut.method, 'run.get'); assert.equal(beforeCut.snapshot.operation, 'delivery');
            assert.equal(beforeCut.snapshot.run.id, admitted.runId); assert.equal(beforeCut.snapshot.run.status, 'running');
            assert(beforeCut.snapshot.run.activeWorkerLaunchId && !beforeCut.snapshot.run.resultRef);
            assert.equal(beforeCut.nextItemSeq, beforeCut.highWaterItemSeq); assert.equal(beforeCut.items.length, beforeCut.highWaterItemSeq);
            assert.equal(beforeCut.nextJournalSeq, beforeCut.highWaterJournalSeq); assert.equal(beforeCut.journal.length, beforeCut.highWaterJournalSeq);
            assert.equal(beforeCut.nextCheckpointCursor, beforeCut.highWaterCheckpointCursor);
            assert.deepEqual(beforeCut.journal, claimed.journal);
            const current = inspectInstalledPublicationClaim(recipe.stateRoot, ledger.uid, admitted.runId); assert(current);
            assert.equal(current.databaseIdentity, claimed.databaseIdentity); assert.equal(current.originalReceiptCommitted, false);
            assert.deepEqual(current.journal, claimed.journal); assert.deepEqual(current.birth, claimed.birth);
            assert.equal(show(services!.supervisorUnit).InvocationID, invocationId);
            assert.equal(await fixtureProcess(pid, ledger.uid), startTicks);
            diagnostic.claimCutDigest = claimed.sqlCutDigest; diagnostic.beforePublicCutDigest = canonicalSha256(beforeCut);
            diagnostic.arenaBirthRef = claimed.claim.evidenceRef; diagnostic.originalOwnerEpoch = 2;
            diagnostic.originalSupervisorPid = pid; diagnostic.originalInvocationId = invocationId;
            const key = publicationClaimRetirementDiagnosticKey({ runId: admitted.runId, planRef: claimed.birth.deliveryPlanRef,
              opId: claimed.claim.opId, attempt: 0, dispatchId: claimed.claim.dispatchId! });
            diagnostic.retirementDiagnosticKey = key;
            let stopped: Awaited<typeof observer.joined> | undefined;
            // Keep the original 10-second unit-history lease outside admission
            // and claim sampling. Missing the physical cut is a refusal, never
            // a reason to extend the lease or signal the process again.
            await withRetainedUnitHistory([services!.supervisorUnit, services!.keeperUnit], async assertRetained => {
              assertRetained(); diagnostic.stage = 'physical_stop'; observer.arm(claimed.birth);
              const remaining = by - Date.now(); assert(remaining > 0);
              stopped = await bounded(observer.joined, Math.min(90000, remaining), 'actual original retirement-stop actor did not join');
              await observer.close();
              assert(isPublicationSignalActorJoinedWithinStop({ monotonicSignalEnterNs: stopped.signal.monotonicEnterNs,
                monotonicJoinedNs: stopped.joined.monotonicNs }));
              const exitBy = Date.now() + 5000;
              for (;;) {
                const exited = show(services!.supervisorUnit);
                if (exited.ActiveState === 'inactive' && exited.MainPID === '0') {
                  assert.equal(exited.SubState, 'dead'); assert.equal(exited.TimeoutStopUSec, '2s'); assert.equal(exited.Result, 'success');
                  assert.equal(exited.ExecMainPID, String(pid)); assert.equal(exited.ExecMainCode, '1'); assert.equal(exited.ExecMainStatus, '0');
                  break;
                }
                assert(Date.now() < exitBy, 'the original retained unit did not expose its actual graceful exit'); await delay(50);
              }
              assertRetained(); await sameKeeper();
            });
            assert(stopped); diagnostic.actorProcessAndPipesJoined = true; diagnostic.originalSupervisorGracefulExitObserved = true;
            diagnostic.signal = stopped.signal; diagnostic.joined = stopped.joined;
            const known = inspectInstalledPublicationClaim(recipe.stateRoot, ledger.uid, admitted.runId); assert(known);
            assert.equal(known.databaseIdentity, claimed.databaseIdentity); assert.deepEqual(known.journal.slice(0, 2), claimed.journal);
            assert.deepEqual(known.birth, claimed.birth); assert.equal(known.originalReceiptCommitted, true);
            assert(known.journal.length === 2 || known.journal.length === 3 && known.journal[2]!.phase === 'completed');
            assert.equal(known.progress.filter(value => value.item.state === 'received_handoff').length, 1);
            const released = inspectInstalledOwnerHistory(recipe.stateRoot).owners;
            assert.equal(released.length, 2); assert.equal(released[1]!.state, 'terminal'); assert.equal(released[1]!.terminalReason, 'graceful_release');
            await client!.close(); client = undefined; await inspectionClient?.close(); inspectionClient = undefined;
            diagnostic.stage = 'successor';
            const restartBy = Date.now() + 30000;
            assert.equal(command('/usr/bin/systemctl', ['--user', 'start', services!.supervisorUnit]).status, 0);
            const successorUnit = show(services!.supervisorUnit);
            assert.notEqual(successorUnit.MainPID, '0'); assert.notEqual(successorUnit.InvocationID, invocationId);
            await selectedSupervisor(services!.supervisorUnit, successorUnit, installedImage, restartBy);
            const history = await waitForSuccessorOwnerHistory(restartBy);
            assert.equal(history.length, 3); assert.equal(history[1]!.state, 'terminal'); assert.equal(history[1]!.terminalReason, 'graceful_release');
            assert.equal(history[2]!.state, 'active'); assert.equal(history[2]!.runtimeBundleRef, bundleDigest);
            await qualifyInstalledOwnerLinks({ stateRoot: recipe.stateRoot, uid: ledger.uid, bundle: signed.bundle, imageDigest: supervisorDigest, report: {} });
            await sameKeeper(); client = await persistentClient(); diagnostic.sameKeeper = true; diagnostic.successorOwnerEpoch = 3;
            diagnostic.stage = 'closure';
            return { admitted, beforeCut, terminalBy: by, verify: async (proof: InstalledPublicationStopResult) => {
              assert.equal(proof.runId, admitted.runId); assert.equal(proof.arenaBirthRef, claimed.claim.evidenceRef);
              assert.equal(proof.dispatchId, claimed.claim.dispatchId); assert.equal(proof.opId, claimed.claim.opId);
              assert.equal(proof.retirementDiagnosticKey, key); assert.equal(proof.originalOwnerEpoch, 2); assert.equal(proof.successorOwnerEpoch, 3);
              await assertWorkerRetired(admitted.runId, proof.publicationWorkerRetirement.launchId, proof.publicationWorkerRetirement);
              await assertArenaAbsent(claimed.birth); await sameKeeper();
              try { assert.notEqual(await processStart(pid), startTicks); }
              catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
              const since = Date.parse(claimed.claim.timestamp), logBy = Date.now() + 5000; assert(Number.isFinite(since));
              for (;;) {
                const remaining = logBy - Date.now(); assert(remaining > 0, 'actual original retirement timing was not observed within five seconds');
                const started = performance.now();
                const log = spawnSync('/usr/bin/journalctl', ['--no-pager', '--all', '--output=json', '--lines=80', '--boot=0',
                  `--since=@${Math.floor(since / 1000)}`, `--until=@${Math.ceil(Date.now() / 1000)}`,
                  `_UID=${ledger.uid}`, `_PID=${pid}`, '_TRANSPORT=stdout', `_SYSTEMD_INVOCATION_ID=${invocationId}`],
                { env: environment, timeout: remaining, killSignal: 'SIGKILL', maxBuffer: 256 * 1024 });
                assert(Buffer.isBuffer(log.stdout) && Buffer.isBuffer(log.stderr)); scanBytes(log.stdout); scanBytes(log.stderr);
                const joinFailure = fixtureCommandJoinDiagnostic(log, remaining, started); if (joinFailure) report.commandJoinFailure ??= joinFailure;
                assert.equal(log.error, undefined, 'actual original journal command must join'); assert.equal(log.signal, null); assert.equal(log.status, 0);
                const snapshot = readInstalledOriginalRetirementJournal(new TextDecoder('utf-8', { fatal: true }).decode(log.stdout),
                  { uid: ledger.uid, pid, invocationId, key });
                assert(Date.now() < logBy, 'actual original retirement timing exceeded five seconds');
                if (snapshot) {
                  assert(isOriginalPublicationFirstParentSignalBracket(snapshot, key, stopped!.signal), 'the original signal must lie strictly inside slot-one first fsync in both clocks');
                  assert(BigInt(snapshot.slots[1][5]!) <= BigInt(stopped!.joined.monotonicNs),
                    'the original native fsync must return before the observed original process death and join');
                  diagnostic.snapshot = snapshot; break;
                }
                await delay(Math.min(50, Math.max(0, logBy - Date.now())));
              }
              assert.equal(postCount, 10); assert.equal(acceptedTcp, postCount); assert.equal(acceptedTls, postCount); assert(!responderFailure);
              Object.assign(diagnostic, { stage: 'closure_verified', originalReceiptHandoffAndCasClosureVerified: true,
                originalWorkerPidStartIndependentlyAbsent: true, originalArenaAndSlotsIndependentlyAbsent: true,
                historicalSealedMAndRecoverableCheckpointVerified: true, redispatchCount: 0, additionalModelPosts: 0 });
            } };
          } catch (error) { failure = error; throw error; }
          finally {
            try { await observer.close(); }
            catch (error) { if (failure) throw new AggregateError([failure, error], 'original stop observer did not join after its original failure'); throw error; }
          }
        },
        cleanupCrash: async source => {
          mark(options.publicationRetirementLate ? 'delivery_late_publication_reconciliation' : 'delivery_cleanup_crash_observer');
          const diagnostic: Record<string, unknown> = { diagnosticOnly: true, qualified: false, stage: 'observer_start',
            originalReceiptCasObjectAbsenceQualified: false, rebootQualified: false };
          report.publicationCleanupCrash = diagnostic;
          const lateDiagnostic: InstalledPublicationLateDiagnostic | undefined = options.publicationRetirementLate ? {
            diagnosticOnly: true, qualified: false, stage: 'observer_start', physicalLateCutQualified: false,
            realPublicCutsQualified: false, preciseInFlightPublicationStopQualified: false,
            currentSealedMDirectoryPhysicalBytesQualified: false,
          } : undefined;
          if (lateDiagnostic) report.publicationLateResult = lateDiagnostic;
          const originalPosts = postCount; if (lateDiagnostic) assert.equal(originalPosts, 10);
          const ownersBefore = inspectInstalledOwnerHistory(recipe.stateRoot).owners;
          assert.equal(ownersBefore.length, 2); const original = ownersBefore[1]!; assert.equal(original.state, 'active');
          const shown = show(services!.supervisorUnit), pid = Number(shown.MainPID), supervisorEntry = signed.bundle.entries.find(entry => entry.role === 'supervisor');
          assert(supervisorEntry); const supervisorDigest = supervisorEntry.digest;
          const originalControlSocket = await lstat(path.join(recipe.stateRoot, 'runtime/control-v1.sock'), { bigint: true });
          assert(originalControlSocket.isSocket() && originalControlSocket.uid === BigInt(ledger.uid));
          const actual = await qualifyInstalledOwnerProcess({ stateRoot: recipe.stateRoot, uid: ledger.uid,
            pid, selectedImage: installedImage, imageDigest: supervisorDigest }, original, {});
          const image = await lstat(installedImage, { bigint: true });
          const observer = startPublicationCrashObserver({ executable: recipe.publicationObserver, prefix, cwd: ledger.home, env: environment,
            stateRoot: recipe.stateRoot, pid, uid: ledger.uid, startTicks: actual.processStartToken.slice('linux-proc-start-ticks:'.length),
            imageDigest: supervisorDigest, imageDevice: image.dev.toString(), imageInode: image.ino.toString(), imageSize: image.size.toString(), scan: scanBytes });
          let failure: unknown;
          try {
            await bounded(observer.ready, 30000, 'actual cleanup crash observer did not arm its original watch');
            // Fixture-owner change before new admission; no model invocation or
            // productive Run is created by the observer/readonly SQL diagnostic.
            for (const file of source.files.filter(file => file.path === 'example.txt')) {
              const target = path.join(source.workspace, file.path), held = await open(target, constants.O_WRONLY | constants.O_NOFOLLOW);
              try { const before = await held.stat(); assert(before.isFile() && before.uid === ledger.uid && before.nlink === 1);
                await held.truncate(0); await held.writeFile(file.before); await held.sync(); }
              finally { await held.close(); }
            }
            const core = request({ protocolVersion: 1, method: 'run.apply', requestId: nextId(), admissionKey: randomBytes(32).toString('base64url'),
              sourceRunId: source.cut.snapshot.run.id, expectedRunResultRef: source.cut.snapshot.run.resultRef,
              budgets: { wallTimeMs: 300000, toolCalls: 1000 } });
            const admitted = await client!.send(core, 30000), runId = accepted(admitted, 'run.apply').snapshot.run.id;
            const by = Date.now() + 90000; diagnostic.stage = 'original_claim'; diagnostic.runId = runId;
            if (lateDiagnostic) Object.assign(lateDiagnostic, { stage: 'original_claim', runId });
            let claimed: ReturnType<typeof inspectInstalledPublicationClaim>;
            for (;;) {
              claimed = inspectInstalledPublicationClaim(recipe.stateRoot, ledger.uid, runId);
              if (claimed) break;
              assert(Date.now() < by, 'the genuine original publication claim was not observed'); await delay(0);
            }
            assert.equal(claimed.originalReceiptCommitted, false, 'the physical cut was missed: original receipt already committed');
            assert.equal(claimed.journal.length, 2); assert.equal(claimed.claim.supervisorInstanceId, original.supervisorInstanceId);
            assert.equal(claimed.claim.stateOwnerEpoch, original.ownerEpoch); diagnostic.claimCutDigest = claimed.sqlCutDigest;
            diagnostic.originalOwnerEpoch = original.ownerEpoch; diagnostic.originalSupervisorPid = pid;
            diagnostic.arenaBirthRef = claimed.claim.evidenceRef;
            const restartBy = Date.now() + 30000;
            observer.arm(claimed.birth); diagnostic.stage = 'physical_kill';
            if (lateDiagnostic) lateDiagnostic.stage = 'physical_kill';
            await bounded(observer.joined, Math.min(90000, by - Date.now()), 'actual cleanup crash observer did not join');
            const joinedAt = new Date().toISOString(); diagnostic.observerJoined = true;
            // This is the first actual complete original SQL cut after the
            // joined kill, not a reconstruction from eventual terminal bytes.
            const crash = inspectInstalledPublicationClaim(recipe.stateRoot, ledger.uid, runId); assert(crash);
            assert.equal(crash.databaseIdentity, claimed.databaseIdentity); assert.equal(crash.originalReceiptCommitted, false,
              'the physical cut was missed: original receipt/handoff committed before actual kill');
            // An automatically started successor may already have recorded the
            // original UNKNOWN. That is not an original receipt commit, but
            // the two original permanent-claim rows must remain byte-identical.
            assert(crash.journal.length === 2 || crash.journal.length === 3 && crash.journal[2]!.phase === 'unknown');
            assert.deepEqual(crash.journal.slice(0, 2), claimed.journal); assert.deepEqual(crash.birth, claimed.birth);
            assert.equal(crash.progress.filter(value => value.item.state === 'desired_committed_cleanup_pending').length, 1);
            diagnostic.firstPostKillSqlCutDigest = crash.sqlCutDigest; diagnostic.originalReceiptCommitAbsent = true; diagnostic.durableProgressPresent = true;
            await client!.close(); client = undefined; await inspectionClient?.close(); inspectionClient = undefined;
            diagnostic.stage = 'successor';
            if (lateDiagnostic) lateDiagnostic.stage = 'successor';
            let successorUnit: Record<string, string>;
            for (;;) {
              successorUnit = show(services!.supervisorUnit);
              if (successorUnit.MainPID !== '0' && successorUnit.MainPID !== shown.MainPID && successorUnit.InvocationID !== shown.InvocationID &&
                  successorUnit.ExecMainPID === successorUnit.MainPID && successorUnit.ActiveState === 'active' && successorUnit.SubState === 'running') break;
              assert(Date.now() < restartBy, 'actual cleanup crash restart exceeded the original 30-second budget'); await delay(50);
            }
            let windowStart: string | undefined, boundStart: string | undefined;
            if (lateDiagnostic) {
              // Bind the actual successor before opening the journal window,
              // not merely when its eventual historical query starts.
              for (;;) {
                const observed = await waitForSuccessorOwnerHistory(restartBy);
                if (observed.length === 3 && observed[2]!.state === 'active') {
                  const process = await qualifyInstalledOwnerProcess({ stateRoot: recipe.stateRoot, uid: ledger.uid,
                    pid: Number(successorUnit.MainPID), selectedImage: installedImage, imageDigest: supervisorDigest }, observed[2]!, {});
                  boundStart = process.processStartToken.slice('linux-proc-start-ticks:'.length);
                  assert.equal(await fixtureProcess(Number(successorUnit.MainPID), ledger.uid), boundStart);
                  windowStart = new Date().toISOString(); lateDiagnostic.windowOpenedAt = windowStart;
                  break;
                }
                assert(Date.now() < restartBy, 'actual late successor identity was not bound within the original restart budget'); await delay(50);
              }
            }
            const successorStart = await selectedSupervisor(services!.supervisorUnit, successorUnit, installedImage, restartBy, originalControlSocket);
            if (lateDiagnostic) assert.equal(successorStart, boundStart);
            const history = await waitForSuccessorOwnerHistory(restartBy);
            assert.equal(history.length, 3); assert.equal(history[1]!.terminalReason, 'superseded_after_owner_death');
            assert.equal(history[2]!.state, 'active');
            await qualifyInstalledOwnerLinks({ stateRoot: recipe.stateRoot, uid: ledger.uid, bundle: signed.bundle, imageDigest: supervisorDigest, report: {} });
            assert.equal(show(services!.keeperUnit).MainPID, keeperBefore.MainPID);
            assert.deepEqual(await readFile(path.join(recipe.stateRoot, 'runtime/keeper.ready')), keeperReady);
            diagnostic.sameKeeper = true; client = await persistentClient();
            diagnostic.stage = 'current_namespace'; let recovered: Record<string, any>;
            let beforeCut: Record<string, any> | undefined, auditCut: Record<string, any> | undefined;
            let lastSampledCutDigest: string | undefined;
            if (lateDiagnostic) lateDiagnostic.stage = 'sampling';
            for (;;) {
              recovered = accepted(await client.send({ protocolVersion: 1, method: 'run.get', runId }), 'run.get');
              if (lateDiagnostic && canonicalSha256(recovered) !== lastSampledCutDigest) {
                const sampled = await readInstalledPublicationProbeSample({ cut: recovered, originalBirth: claimed.birth,
                  readRetainedArtifact: readCas, readOwnerHistory: async (observe?: (stage: InstalledOwnerHistoryReadStage) => void) => (await waitForInstalledOwnerHistory(recipe.stateRoot, Date.now() + 1000, observe)).owners });
                // Identical actual public cuts cannot expose a new immutable
                // CAS fact. Avoid rescanning their bytes on every poll; the
                // full final readers independently reread all retained facts.
                lastSampledCutDigest = sampled.observedCutDigest;
                if (sampled.probes.length) lateDiagnostic.probes = sampled.probes;
                if (sampled.phase === 'first_before' && !beforeCut) {
                  beforeCut = recovered; lateDiagnostic.beforePublicCutDigest = sampled.observedCutDigest;
                } else if (sampled.phase === 'first_audit' && !auditCut) {
                  auditCut = recovered; lateDiagnostic.auditPublicCutDigest = sampled.observedCutDigest;
                }
              }
              if (['succeeded', 'failed', 'cancelled', 'completed_unverified'].includes(recovered.snapshot.run.status)) break;
              assert(Date.now() < by, 'actual cleanup crash recovery exceeded its original 90-second window'); await delay(50);
            }
            const recoveryInput = { cut: recovered, originalBirth: claimed.birth,
              expectedFiles: source.files.map(file => ({ path: file.path, text: file.after })), sourceResultRef: source.cut.snapshot.run.resultRef,
              readRetainedArtifact: readCas, readOwnerHistory: async (observe?: (stage: InstalledOwnerHistoryReadStage) => void) => (await waitForInstalledOwnerHistory(recipe.stateRoot, Date.now() + 1000, observe)).owners };
            if (lateDiagnostic) {
              // Preserve the actual single or dual observed packets before
              // asserting that this run hit the intended late cut. A normal
              // within-probe miss is diagnostic only and still fails below.
              const probes = lateDiagnostic.probes ?? []; assert(probes.length >= 1 && probes.length <= 2);
              for (const probe of probes) assert.equal(probe.owningSupervisorInstanceId, history[2]!.supervisorInstanceId);
              const successorPid = Number(successorUnit.MainPID), successor = history[2]!;
              const bindCurrentProcess = async () => {
                assert.equal(await fixtureProcess(successorPid, ledger.uid), successorStart);
                const observed = await qualifyInstalledOwnerProcess({ stateRoot: recipe.stateRoot, uid: ledger.uid,
                  pid: successorPid, selectedImage: installedImage, imageDigest: supervisorDigest }, successor, {});
                assert.equal(observed.processStartToken, 'linux-proc-start-ticks:' + successorStart);
                assert.equal(await fixtureProcess(successorPid, ledger.uid), successorStart);
              };
              assert(windowStart); const logBy = Date.now() + 5000;
              for (;;) {
                assert(Date.now() < logBy, 'actual late namespace packets were not observed within the original five-second window');
                await bindCurrentProcess();
                const remaining = logBy - Date.now(); assert(remaining > 0);
                const until = new Date().toISOString(), started = performance.now();
                const log: SpawnSyncReturns<Buffer> = spawnSync('/usr/bin/journalctl', ['--no-pager', '--all', '--no-tail', '--output=json', '--boot=0',
                  `--since=@${(Date.parse(windowStart) / 1000).toFixed(3)}`, `--until=@${(Date.parse(until) / 1000).toFixed(3)}`,
                  `_UID=${ledger.uid}`, `_PID=${successorPid}`, '_TRANSPORT=stdout'],
                { env: environment, timeout: remaining, killSignal: 'SIGKILL', maxBuffer: 256 * 1024 });
                assert(Buffer.isBuffer(log.stdout) && Buffer.isBuffer(log.stderr)); scanBytes(log.stdout); scanBytes(log.stderr);
                const joinFailure = fixtureCommandJoinDiagnostic(log, remaining, started);
                if (joinFailure) report.commandJoinFailure ??= joinFailure;
                assert.equal(log.error, undefined, 'actual complete late journal command must join'); assert.equal(log.signal, null); assert.equal(log.status, 0);
                const text = new TextDecoder('utf-8', { fatal: true }).decode(log.stdout);
                let snapshots: InstalledPublicationLateDiagnostic['snapshots'];
                if (probes.length === 2) {
                  const observedWindow = readInstalledLatePublicationRetirementWindow(text, { uid: ledger.uid, pid: successorPid,
                    invocationId: successorUnit.InvocationID!, expiredProbeKey: probes[0]!.key, freshProbeKey: probes[1]!.key });
                  if (observedWindow.phase === 'complete') { snapshots = observedWindow.snapshots; delete lateDiagnostic.namespaceWindowProgress; }
                  else if (observedWindow.phase === 'first_packet_only') {
                    lateDiagnostic.snapshots = observedWindow.snapshots;
                    lateDiagnostic.namespaceWindowProgress = { diagnosticOnly: true, complete: false, observedGroups: 1 };
                  }
                } else {
                  const value = readInstalledNamespaceRetirementJournal(text, { uid: ledger.uid, pid: successorPid,
                    invocationId: successorUnit.InvocationID!, key: probes[0]!.key });
                  if (value) snapshots = Object.freeze([value]);
                }
                await bindCurrentProcess();
                assert(Date.now() < logBy, 'actual late namespace packets exceeded the original five-second observation window');
                if (snapshots) { lateDiagnostic.snapshots = snapshots; lateDiagnostic.stage = 'span_observed';
                  lateDiagnostic.currentProcessLifetimeAndImageBound = true; break; }
                await delay(Math.min(50, Math.max(0, logBy - Date.now())));
              }
              if (lateDiagnostic.snapshots!.length === 2) assertInstalledPublicationLateCausalOrder({
                expiredSnapshot: lateDiagnostic.snapshots![0], freshSnapshot: lateDiagnostic.snapshots![1] });
              if (probes[0]!.completedAt) lateDiagnostic.interval = assessInstalledPublicationLateInterval({
                snapshot: lateDiagnostic.snapshots![0], key: probes[0]!.key, probeStartedAt: probes[0]!.probeStartedAt,
                probeDeadlineAt: probes[0]!.probeDeadlineAt, completedAt: probes[0]!.completedAt });
              assert(beforeCut && auditCut, 'actual first in-flight beforeCut and sole-audit auditCut must both be captured; an eventual prefix is not a substitute');
              assert.equal(probes.length, 2); assert.equal(probes[0]!.probeOrdinal, 1); assert.equal(probes[1]!.probeOrdinal, 2);
              assert(joinedAt <= probes[0]!.probeStartedAt, 'the original external observer must actually join before the first native probe');
              assert(windowStart <= probes[0]!.probeStartedAt, 'the actual successor binding must precede the original probe window');
              const audit = await assertInstalledPublicationLateAudit({ ...recoveryInput, beforeCut, auditCut });
              assert.equal(audit.expiredProbeNonceDigest, probes[0]!.probeNonceDigest);
              assert(probes[0]!.completedAt);
              assert(lateDiagnostic.interval?.hit, 'the same original continuous parent fsync must really cross the original UTC probe deadline');
              lateDiagnostic.realPublicCutsQualified = true; lateDiagnostic.stage = 'audit_verified';
            }
            const proof = lateDiagnostic
              ? await assertInstalledPublicationLateAuditRecovery({ ...recoveryInput, beforeCut: beforeCut!, auditCut: auditCut! })
              : await assertInstalledPublicationCleanupRecovery(recoveryInput);
            assert(joinedAt <= proof.probeStartedAt, 'external observer process, pipes and FDs must join before the fresh native probe');
            if (options.publicationRetirementDiagnostics && !lateDiagnostic) {
              // This observation measures the actual namespace task only. It
              // does not turn either clock into authority or qualify a late
              // result / in-flight stop. The complete CAS proof above and all
              // original physical retirement checks below remain mandatory.
              const successorPid = Number(successorUnit.MainPID), successor = history[2]!;
              const logBy = Date.now() + 5000, since = Date.parse(proof.probeStartedAt);
              assert(Number.isFinite(since));
              const bindCurrentProcess = async () => {
                assert.equal(await fixtureProcess(successorPid, ledger.uid), successorStart);
                const observed = await qualifyInstalledOwnerProcess({ stateRoot: recipe.stateRoot, uid: ledger.uid,
                  pid: successorPid, selectedImage: installedImage, imageDigest: supervisorDigest }, successor, {});
                assert.equal(observed.processStartToken, 'linux-proc-start-ticks:' + successorStart);
                assert.equal(await fixtureProcess(successorPid, ledger.uid), successorStart);
              };
              for (;;) {
                assert(Date.now() < logBy, 'actual namespace retirement timing was not observed within the original five-second window');
                await bindCurrentProcess();
                const remaining = logBy - Date.now(); assert(remaining > 0);
                const started = performance.now();
                const log = spawnSync('/usr/bin/journalctl', ['--no-pager', '--all', '--output=json', '--lines=80', '--boot=0',
                  `--since=@${Math.floor(since / 1000)}`, `--until=@${Math.ceil(Date.now() / 1000)}`,
                  `_UID=${ledger.uid}`, `_PID=${successorPid}`, '_TRANSPORT=stdout'],
                { env: environment, timeout: remaining, killSignal: 'SIGKILL', maxBuffer: 256 * 1024 });
                assert(Buffer.isBuffer(log.stdout) && Buffer.isBuffer(log.stderr));
                scanBytes(log.stdout); scanBytes(log.stderr);
                const joinFailure = fixtureCommandJoinDiagnostic(log, remaining, started);
                if (joinFailure) report.commandJoinFailure ??= joinFailure;
                assert.equal(log.error, undefined, 'actual journal command must join'); assert.equal(log.signal, null); assert.equal(log.status, 0);
                const snapshot = readInstalledNamespaceRetirementJournal(new TextDecoder('utf-8', { fatal: true }).decode(log.stdout), {
                  uid: ledger.uid, pid: successorPid, invocationId: successorUnit.InvocationID!, key: proof.retirementDiagnosticKey });
                await bindCurrentProcess();
                assert(Date.now() < logBy, 'actual namespace retirement timing exceeded the original five-second observation window');
                if (snapshot) {
                  report.publicationRetirementTiming = { diagnosticOnly: true, physicalLateCutQualified: false,
                    probeStartedAt: proof.probeStartedAt, probeDeadlineAt: proof.probeDeadlineAt, snapshot };
                  break;
                }
                await delay(Math.min(50, Math.max(0, logBy - Date.now())));
              }
            }
            const retired = inspectInstalledRecoveredWorkerRetirement(recipe.stateRoot, ledger.uid, { runId,
              supervisorInstanceId: claimed.claim.supervisorInstanceId!, leaseEpoch: claimed.claim.leaseEpoch,
              inspectorIdentityRef: proof.inspectorIdentityRef, inspectorIdentityDigest: proof.inspectorIdentityDigest, resources: proof.generationResources });
            try { assert.notEqual('linux-proc-start-ticks:' + await processStart(retired.pid), retired.processStartToken); }
            catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
            await assert.rejects(lstat(path.join(recipe.stateRoot, retired.quarantinePath)), (error: unknown) => (error as NodeJS.ErrnoException).code === 'ENOENT');
            if (lateDiagnostic) await assertArenaAbsent(claimed.birth);
            assert.deepEqual((await readdir(source.workspace)).sort(), source.files.map(file => file.path).sort());
            for (const file of source.files) {
              const target = path.join(source.workspace, file.path), info = await lstat(target);
              assert(info.isFile() && !info.isSymbolicLink() && info.uid === ledger.uid && info.gid === ledger.gid && info.nlink === 1 && (info.mode & 0o7777) === 0o644);
              assert.equal(await readFile(target, 'utf8'), file.after);
            }
            assert.deepEqual(accepted(await client.send({ protocolVersion: 1, method: 'run.get', runId: source.cut.snapshot.run.id }), 'run.get'), source.cut,
              'the preverified original source Run cannot be changed by recovery');
            const queries = [];
            for (const method of ['run.result', 'run.diff']) {
              const response = await client.send({ protocolVersion: 1, method, runId }), result = accepted(response, method);
              const descriptor = method === 'run.result' ? result.result : result.diff;
              const expectedRef = method === 'run.result' ? proof.resultRef : proof.diffRef;
              assert.equal(result.runId, runId); assert.equal(descriptor.ref, expectedRef); assert.equal(descriptor.digest, expectedRef);
              assert.equal(descriptor.mediaType, 'application/json');
              if (method === 'run.result') assert.equal(result.verificationClosureRef, proof.verificationClosureRef);
              const downloaded = await readPublicArtifact(descriptor.ref); assert.equal(downloaded.length, descriptor.sizeBytes);
              assert.equal(sha256Bytes(downloaded), descriptor.digest); queries.push(response);
            }
            const projectionBytes = await readPublicArtifact(proof.projectionRef); assert.equal(sha256Bytes(projectionBytes), proof.projectionRef);
            const events = accepted(await client.send({ protocolVersion: 1, method: 'run.attach', runId, afterEventSeq: 0, limit: 1000 }), 'run.attach');
            assert.equal(events.nextEventSeq, events.highWaterEventSeq);
            const terminals = events.events.filter((event: any) => event.kind === 'state_changed' &&
              ['succeeded', 'failed', 'cancelled', 'completed_unverified'].includes(event.status));
            assert.equal(terminals.length, 1); assert.equal(terminals[0].status, 'succeeded'); assert.equal(terminals[0].resultRef, proof.resultRef);
            await client.close(); client = await persistentClient();
            assert.deepEqual(accepted(await client.send({ protocolVersion: 1, method: 'run.get', runId }), 'run.get'), recovered);
            assert.deepEqual(await client.send(core, 30000), admitted);
            for (const [index, method] of ['run.result', 'run.diff'].entries()) assert.deepEqual(await client.send({ protocolVersion: 1, method, runId }), queries[index]);
            Object.assign(diagnostic, { qualified: true, stage: 'complete', successorOwnerEpoch: proof.successorOwnerEpoch,
              namespaceEvidenceRef: proof.namespaceEvidenceRef, originalUnknownSettlementRef: proof.originalUnknownSettlementRef,
              resolutionBudgetDeltaZero: true, redispatchCount: 0, originalRetiredWorkerObservedAbsent: true, sameReplayAfterReconnect: true });
            if (lateDiagnostic) {
              assert.equal(postCount, originalPosts);
              Object.assign(lateDiagnostic, { stage: 'closure_verified', originalWaitUnchanged: true,
                oldTaskJoinedAndTimedOut: true, originalBackoffAndFreshNonceVerified: true,
                resolutionBudgetDeltaZero: true, redispatchCount: 0, additionalModelPosts: 0,
                originalWorkerAndArenaIndependentlyAbsent: true, sameReplayAfterReconnect: true });
            }
          } catch (error) { failure = error; throw error; }
          finally {
            try { await observer.close(); }
            catch (error) { if (failure) throw new AggregateError([failure, error], 'cleanup crash observer did not join after its original failure'); throw error; }
          }
        },
      }, options.publicationRetirementStop ? { faultCase: 'original_stop' } : options.publicationRetirementLate ? { faultCase: 'late_result' } : {});
      assert.equal(postCount, 10); assert.equal(acceptedTcp, postCount); assert.equal(acceptedTls, postCount); assert(!responderFailure);
      assert.equal(originalPublicResultBytes.size, 10);
    }
    }
    report.qualified = true;
  } catch (error) { primary = error; }
  finally {
    if (pr532 && primary) try {
      const before = lstatSync(recipe.stateRoot, { bigint: true }), volume = statfsSync(recipe.stateRoot, { bigint: true });
      const after = lstatSync(recipe.stateRoot, { bigint: true });
      assert(before.isDirectory() && after.isDirectory() && before.dev === after.dev && before.ino === after.ino);
      report.pr532FilesystemAtFailure = { diagnosticOnly: true, rootDevice: String(before.dev), rootInode: String(before.ino),
        totalBytes: String(volume.blocks * volume.bsize), freeBytes: String(volume.bfree * volume.bsize),
        availableBytes: String(volume.bavail * volume.bsize), freeInodes: String(volume.ffree) };
    } catch { /* Optional capacity data supplies no quota, resource-join or completion proof. */ }
    const cleanup: unknown[] = [];
    try { await client?.close(); } catch (error) { cleanup.push(error); }
    try { await inspectionClient?.close(); } catch (error) { cleanup.push(error); }
    try {
      if (registryServer) {
        registryServer.closeAllConnections();
        await bounded(new Promise<void>(resolve => registryServer!.close(() => resolve())), 10000, 'owned public registry server did not join');
        await bounded(Promise.all(registrySockets), 10000, 'owned public registry sockets did not join');
      }
      if (server) {
        server.closeAllConnections();
        await bounded(new Promise<void>(resolve => server!.close(() => resolve())), 10000, 'owned HTTPS server did not join');
        await bounded(Promise.all(sockets), 10000, 'owned HTTPS sockets did not join'); report.httpsJoined = true;
        if (pr532) report.pr532ControlledTransport = { postCount, acceptedTcp, acceptedTls, responderFailure };
      }
    } catch (error) { cleanup.push(error); }
    try {
      if (services) {
        const units = [services.supervisorUnit, services.keeperUnit] as const;
        const before = units.map(unit => show(unit));
        let serverAuthenticationObservation: Record<string, unknown> | undefined;
        let storeFailureObservation: Record<string, unknown> | undefined;
        let assemblyWorkObservation: Record<string, unknown> | undefined;
        if (storeFailureDiagnostics) report.builtinWorkDiagnostics = { diagnosticOnly: true, kind: 'unavailable',
          reason: storeFailureBinding ? 'original_join_missing' : 'preexisting_binding_missing' };
        if (storeFailureDiagnostics && primary) report.storeFailureDiagnostics = { diagnosticOnly: true, kind: 'unavailable',
          reason: storeFailureBinding ? 'original_join_missing' : 'preexisting_binding_missing' };
        if (storeFailureDiagnostics && primary) report.assemblyWorkDiagnostics = { diagnosticOnly: true, kind: 'unavailable',
          reason: storeFailureBinding ? 'original_join_missing' : 'preexisting_binding_missing',
          ...(!storeFailureBinding && storeBindingFailureStage ? { bindingFailureStage: storeBindingFailureStage } : {}) };
        await withRetainedUnitHistory(units, async assertRetained => {
          let originalStopFailed = false;
          try {
            assertRetained();
            assert.equal(command('/usr/bin/systemctl', ['--user', 'stop', ...units]).status, 0);
            const after = units.map(unit => show(unit));
            report.unitStopObservation = projectInstalledUnitStopObservation(before, after);
            for (let index = 0; index < units.length; index++) {
              const stopped = after[index]!;
              assert.equal(stopped.ActiveState, 'inactive'); assert.equal(stopped.MainPID, '0');
              assert.equal(stopped.TimeoutStopUSec, '2s'); assert.equal(stopped.Result, 'success');
              assert.equal(stopped.ExecMainCode, '1'); assert.equal(stopped.ExecMainStatus, '0');
              if (/^[1-9][0-9]*$/u.test(before[index]!.MainPID!)) await assert.rejects(lstat('/proc/' + before[index]!.MainPID), { code: 'ENOENT' });
            }
            // Numeric capacity observations are read only after the complete
            // original stop/status/PID assertions. No diagnostic I/O enters
            // READY, authentication, installation30 or the measured Stop2.
            if (storeFailureBinding) {
              const binding = storeFailureBinding;
              const originalGone = await lstat('/proc/' + binding.pid).then(() => false,
                error => { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return true; throw error; });
              if (originalGone) {
                assertRetained();
                const stamp = (value: number) => '@' + Math.floor(value / 1000) + '.' + String(value % 1000).padStart(3, '0');
                const resourceLog = spawnSync('/usr/bin/journalctl', ['--no-pager', '--all', '--no-tail', '--output=cat', '--boot=0',
                  `--since=${stamp(binding.windowOpenedAt)}`, `--until=${stamp(Date.now())}`,
                  `_UID=${ledger.uid}`, `_PID=${binding.pid}`, '_TRANSPORT=stdout', `_SYSTEMD_INVOCATION_ID=${binding.invocationId}`],
                { env: environment, timeout: 5000, killSignal: 'SIGKILL', maxBuffer: 256 * 1024 });
                assert(Buffer.isBuffer(resourceLog.stdout) && Buffer.isBuffer(resourceLog.stderr));
                // Keep original stdout/stderr as independent complete streams.
                // Replay only exact fixed numeric lines from already scanned
                // cat bytes; no JSON rewriting, new literals or scan reset.
                scanBytes(resourceLog.stdout); scanBytes(resourceLog.stderr);
                if (!resourceLog.error && !resourceLog.signal && resourceLog.status === 0)
                  replayScannedResourceLines(resourceLog.stdout, bytes => {
                    assert.equal(writeResourceDiagnostic(2, bytes), bytes.length);
                  });
                resourceLog.stdout.fill(0); resourceLog.stderr.fill(0); assertRetained();
              }
            }
            // The original service stop, terminal status and actual PID absence
            // above must finish first. No new image/journal await can hide a
            // missed original stop boundary. Retain the exact old unit until the
            // bounded whole-window read completes; never use a PID fallback.
            if (serverAuthenticationFailure && serverAuthenticationBinding &&
                String(serverAuthenticationBinding.pid) === before[0]!.MainPID &&
                serverAuthenticationBinding.invocationId === before[0]!.InvocationID) {
              report.serverAuthentication = { diagnosticOnly: true, kind: 'unavailable', reason: 'journal_unavailable' };
              try {
                assertRetained();
                const until = Date.now(), logBy = until + 5000;
                const timestamp = (value: number) => '@' + Math.floor(value / 1000) + '.' + String(value % 1000).padStart(3, '0');
                const log = spawnSync('/usr/bin/journalctl', ['--no-pager', '--all', '--no-tail', '--output=json', '--boot=0',
                  `--since=${timestamp(serverAuthenticationBinding.windowOpenedAt)}`, `--until=${timestamp(until)}`,
                  `_UID=${ledger.uid}`, `_PID=${serverAuthenticationBinding.pid}`, '_TRANSPORT=stdout',
                  `_SYSTEMD_INVOCATION_ID=${serverAuthenticationBinding.invocationId}`],
                { env: environment, timeout: 5000, killSignal: 'SIGKILL', maxBuffer: 256 * 1024 });
                assert(Buffer.isBuffer(log.stdout) && Buffer.isBuffer(log.stderr)); scanBytes(log.stdout); scanBytes(log.stderr);
                assert.equal(log.error, undefined, 'actual server diagnostic journal command must join');
                assert.equal(log.signal, null); assert.equal(log.status, 0);
                const records = readInstalledServerAuthenticationJournal(new TextDecoder('utf-8', { fatal: true }).decode(log.stdout),
                  { uid: ledger.uid, pid: serverAuthenticationBinding.pid, invocationId: serverAuthenticationBinding.invocationId });
                assert(Date.now() < logBy, 'actual server diagnostic journal exceeded five seconds'); assertRetained();
                if (records) serverAuthenticationObservation = { diagnosticOnly: true, kind: 'observed',
                  source: 'actual_joined_original_supervisor_journal', preexistingProcessStartAndFullImageBound: true,
                  originalInvocationBound: true, originalServerJoined: true, records };
              } catch { /* Diagnosis never replaces the original failure or invents a missing observation. */ }
            }
            if (storeFailureDiagnostics && storeFailureBinding &&
                String(storeFailureBinding.pid) === before[0]!.MainPID && storeFailureBinding.invocationId === before[0]!.InvocationID) {
              report.storeFailureDiagnostics = { diagnosticOnly: true, kind: 'unavailable', reason: 'journal_unavailable' };
              report.assemblyWorkDiagnostics = { diagnosticOnly: true, kind: 'unavailable', reason: 'journal_unavailable' };
              try {
                assertRetained();
                const until = Date.now(), logBy = until + 5000;
                const timestamp = (value: number) => '@' + Math.floor(value / 1000) + '.' + String(value % 1000).padStart(3, '0');
                const log = spawnSync('/usr/bin/journalctl', ['--no-pager', '--all', '--no-tail', '--output=json', '--boot=0',
                  `--since=${timestamp(storeFailureBinding.windowOpenedAt)}`, `--until=${timestamp(until)}`,
                  `_UID=${ledger.uid}`, `_PID=${storeFailureBinding.pid}`, '_TRANSPORT=stdout',
                  `_SYSTEMD_INVOCATION_ID=${storeFailureBinding.invocationId}`],
                { env: environment, timeout: 5000, killSignal: 'SIGKILL', maxBuffer: 256 * 1024 });
                assert(Buffer.isBuffer(log.stdout) && Buffer.isBuffer(log.stderr)); scanBytes(log.stdout); scanBytes(log.stderr);
                assert.equal(log.error, undefined, 'actual Store diagnostic journal command must join');
                assert.equal(log.signal, null); assert.equal(log.status, 0);
                const text = new TextDecoder('utf-8', { fatal: true }).decode(log.stdout);
                if (PR532_CPU_DIAGNOSTIC) try {
                  report.cpuDiagnostic = { source: 'actual_joined_original_supervisor_journal',
                    preexistingProcessStartAndFullImageBound: true, originalInvocationBound: true, originalServerJoined: true,
                    ...readInstalledCpuJournal(text, { uid: ledger.uid, pid: storeFailureBinding.pid, invocationId: storeFailureBinding.invocationId }) };
                } catch { report.cpuDiagnostic = { diagnosticOnly: true, kind: 'unavailable' }; }
                const nativeFailure = readInstalledBuiltinNativeFailureJournal(text,
                  { uid: ledger.uid, pid: storeFailureBinding.pid, invocationId: storeFailureBinding.invocationId });
                if (nativeFailure) report.builtinNativeFailure = { diagnosticOnly: true,
                  source: 'actual_joined_original_supervisor_journal', ...nativeFailure };
                const broker = readInstalledModelBrokerDiagnosticJournal(text,
                  { uid: ledger.uid, pid: storeFailureBinding.pid, invocationId: storeFailureBinding.invocationId });
                const summary = readInstalledStoreDiagnosticJournal(text,
                  { uid: ledger.uid, pid: storeFailureBinding.pid, invocationId: storeFailureBinding.invocationId });
                assert(Date.now() < logBy, 'actual Store diagnostic journal exceeded five seconds'); assertRetained();
                if (broker) report.modelBrokerDiagnostic = { diagnosticOnly: true,
                  source: 'actual_joined_original_supervisor_journal', ...broker };
                if (summary) storeFailureObservation = { diagnosticOnly: true, kind: 'observed',
                  source: 'actual_joined_original_supervisor_journal', preexistingProcessStartAndFullImageBound: true,
                  originalInvocationBound: true, originalServerJoined: true, summary };
                try {
                  const work = readInstalledBuiltinWorkJournal(text,
                    { uid: ledger.uid, pid: storeFailureBinding.pid, invocationId: storeFailureBinding.invocationId });
                  assert(Date.now() < logBy, 'actual builtin work journal exceeded five seconds'); assertRetained();
                  if (work) report.builtinWorkDiagnostics = { diagnosticOnly: true, kind: 'observed',
                    source: 'actual_joined_original_supervisor_journal', preexistingProcessStartAndFullImageBound: true,
                    originalInvocationBound: true, originalServerJoined: true, ...work };
                } catch { /* Fixed counters cannot replace a failure, identity or real join. */ }
                try {
                  const work = readInstalledAssemblyWorkJournal(text,
                    { uid: ledger.uid, pid: storeFailureBinding.pid, invocationId: storeFailureBinding.invocationId });
                  assert(Date.now() < logBy, 'actual assembly work journal exceeded five seconds');
                  assertRetained();
                  if (work) assemblyWorkObservation = { diagnosticOnly: true, kind: 'observed',
                    source: 'actual_joined_original_supervisor_journal', preexistingProcessStartAndFullImageBound: true,
                    originalInvocationBound: true, originalServerJoined: true, cuts: work.cuts };
                } catch { /* A missing numeric cut cannot change the original summary or failure. */ }
              } catch { /* Preserve the original failure, stop deadline and missing-diagnosis classification. */ }
            }
          } catch (error) { originalStopFailed = true; throw error; }
          finally {
            // Independent fixed arrival data survives an abnormal original
            // exit. It cannot satisfy the successful Stop/join assertions
            // above, nor manufacture a Store exit summary or Run attribution.
            if (storeFailureDiagnostics && (primary || originalStopFailed)) {
              if (originalStopFailed) report.assemblyWorkDiagnostics = { diagnosticOnly: true, kind: 'unavailable',
                reason: storeFailureBinding ? 'journal_unavailable' : 'preexisting_binding_missing',
                ...(!storeFailureBinding && storeBindingFailureStage ? { bindingFailureStage: storeBindingFailureStage } : {}) };
              report.publicationWorkDiagnostics = { diagnosticOnly: true, profile: 'publication_work_v2', kind: 'unavailable',
                reason: storeFailureBinding ? 'original_lifetime_missing' : 'preexisting_binding_missing' };
              report.publicationStageDiagnostics = { diagnosticOnly: true, kind: 'unavailable',
                reason: storeFailureBinding ? 'original_lifetime_missing' : 'preexisting_binding_missing' };
              report.originalStopPhaseDiagnostic = { diagnosticOnly: true, kind: 'unavailable',
                reason: storeFailureBinding ? 'original_lifetime_missing' : 'preexisting_binding_missing' };
              if (mcpJourney) report.mcpAdminLifecycleDiagnostics = { diagnosticOnly: true, kind: 'unavailable',
                reason: storeFailureBinding ? 'original_lifetime_missing' : 'preexisting_binding_missing' };
              const sameStoppedLifetime = storeFailureBinding !== undefined && String(storeFailureBinding.pid) === before[0]!.MainPID &&
                storeFailureBinding.invocationId === before[0]!.InvocationID;
              if (storeFailureBinding && (sameStoppedLifetime || mcpJourney)) try {
                assertRetained();
                await assert.rejects(lstat('/proc/' + storeFailureBinding.pid), { code: 'ENOENT' });
                if (sameStoppedLifetime) {
                  report.publicationWorkDiagnostics = { diagnosticOnly: true, profile: 'publication_work_v2', kind: 'unavailable', reason: 'journal_unavailable' };
                  report.publicationStageDiagnostics = { diagnosticOnly: true, kind: 'unavailable', reason: 'journal_unavailable' };
                  report.originalStopPhaseDiagnostic = { diagnosticOnly: true, kind: 'unavailable', reason: 'journal_unavailable' };
                }
                if (mcpJourney) report.mcpAdminLifecycleDiagnostics = { diagnosticOnly: true, kind: 'unavailable', reason: 'journal_unavailable' };
                const until = Date.now(), logBy = until + 5000;
                const timestamp = (value: number) => '@' + Math.floor(value / 1000) + '.' + String(value % 1000).padStart(3, '0');
                const log = spawnSync('/usr/bin/journalctl', ['--no-pager', '--all', '--no-tail', '--output=json', '--boot=0',
                  mcpJourney
                    ? '--grep=^(CLIQ_PUBLICATION_STAGE_V1:|CLIQ_STORE_STOP_PHASE_V1:|CLIQ_PUBLICATION_FAILURE_V1:|CLIQ_CONTROL_READ_FAILURE_V1:|CLIQ_PUBLICATION_WORK_V2:|CLIQ_MCP_ADMIN_LIFECYCLE_V1:)'
                    : '--grep=^(CLIQ_PUBLICATION_STAGE_V1:|CLIQ_STORE_STOP_PHASE_V1:|CLIQ_PUBLICATION_FAILURE_V1:|CLIQ_CONTROL_READ_FAILURE_V1:|CLIQ_PUBLICATION_WORK_V2:)',
                  `--since=${timestamp(storeFailureBinding.windowOpenedAt)}`, `--until=${timestamp(until)}`,
                  `_UID=${ledger.uid}`, `_PID=${storeFailureBinding.pid}`, '_TRANSPORT=stdout',
                  `_SYSTEMD_INVOCATION_ID=${storeFailureBinding.invocationId}`],
                { env: environment, timeout: 5000, killSignal: 'SIGKILL', maxBuffer: 256 * 1024 });
                assert(Buffer.isBuffer(log.stdout) && Buffer.isBuffer(log.stderr)); scanBytes(log.stdout); scanBytes(log.stderr);
                assert.equal(log.error, undefined); assert.equal(log.signal, null);
                assert(log.status === 0 || log.status === 1 && log.stdout.length === 0 && log.stderr.length === 0,
                  'bounded journal query failed');
                const text = new TextDecoder('utf-8', { fatal: true }).decode(log.stdout);
                const observation = readInstalledPublicationStageJournal(text,
                  { uid: ledger.uid, pid: storeFailureBinding.pid, invocationId: storeFailureBinding.invocationId });
                const stopPhase = readInstalledStoreStopPhaseJournal(text,
                  { uid: ledger.uid, pid: storeFailureBinding.pid, invocationId: storeFailureBinding.invocationId });
                const publicationFailure = readInstalledPublicationFailureJournal(text,
                  { uid: ledger.uid, pid: storeFailureBinding.pid, invocationId: storeFailureBinding.invocationId });
                const controlReadFailure = readInstalledControlReadFailureJournal(text,
                  { uid: ledger.uid, pid: storeFailureBinding.pid, invocationId: storeFailureBinding.invocationId });
                if (sameStoppedLifetime && controlReadFailure) report.controlReadFailure = { diagnosticOnly: true,
                  source: 'actual_absent_original_supervisor_journal', preexistingProcessStartAndFullImageBound: true,
                  originalInvocationBound: true, originalPidObservedAbsent: true, ...controlReadFailure };
                if (sameStoppedLifetime && publicationFailure) report.publicationPreparationFailure = { diagnosticOnly: true,
                  source: 'actual_absent_original_supervisor_journal', preexistingProcessStartAndFullImageBound: true, originalInvocationBound: true,
                  originalPidObservedAbsent: true, ...publicationFailure };
                assert(Date.now() < logBy, 'actual publication-stage journal exceeded five seconds'); assertRetained();
                if (mcpJourney) try {
                  const lifecycle = readInstalledMcpAdminJournal(text,
                    { uid: ledger.uid, pid: storeFailureBinding.pid, invocationId: storeFailureBinding.invocationId });
                  if (lifecycle) report.mcpAdminLifecycleDiagnostics = { diagnosticOnly: true, kind: 'observed',
                    source: 'actual_absent_original_supervisor_journal', preexistingProcessStartAndFullImageBound: true,
                    originalInvocationBound: true, originalPidObservedAbsent: true,
                    originalStopSucceeded: sameStoppedLifetime && !originalStopFailed, ...lifecycle };
                } catch { /* A malformed passive marker cannot discard original stage/Stop observations or imply a join. */ }
                if (sameStoppedLifetime && observation) report.publicationStageDiagnostics = { diagnosticOnly: true, kind: 'observed',
                  source: 'actual_absent_original_supervisor_journal', preexistingProcessStartAndFullImageBound: true,
                  originalInvocationBound: true, originalPidObservedAbsent: true, phases: observation.phases };
                if (sameStoppedLifetime && stopPhase) report.originalStopPhaseDiagnostic = { diagnosticOnly: true, kind: 'observed',
                  source: 'actual_absent_original_supervisor_journal', preexistingProcessStartAndFullImageBound: true,
                  originalInvocationBound: true, originalPidObservedAbsent: true, phase: stopPhase.phase };
                if (sameStoppedLifetime) try {
                  const work = readInstalledPublicationWorkJournal(text,
                    { uid: ledger.uid, pid: storeFailureBinding.pid, invocationId: storeFailureBinding.invocationId });
                  assert(Date.now() < logBy, 'actual publication work journal exceeded five seconds'); assertRetained();
                  if (work && (!publicationDeadlineRunId || work.snapshots.some(snapshot =>
                    snapshot.runs.some(run => run.runId === publicationDeadlineRunId))))
                    report.publicationWorkDiagnostics = { diagnosticOnly: true, kind: 'observed', ...work,
                      source: 'actual_absent_original_supervisor_journal', preexistingProcessStartAndFullImageBound: true,
                      originalInvocationBound: true, originalPidObservedAbsent: true,
                      ...(publicationDeadlineRunId ? { terminalDeadlineRunId: publicationDeadlineRunId } : {}) };
                  else if (work && publicationDeadlineRunId) report.publicationWorkDiagnostics = { diagnosticOnly: true,
                    profile: 'publication_work_v2', kind: 'unavailable', reason: 'terminal_deadline_run_not_observed' };
                } catch { /* V2 absence/malformed data cannot discard V1 observations or the original failure. */ }
                if (sameStoppedLifetime && originalStopFailed) try {
                  // A separate fixed stream preserves the original journal's
                  // entry/byte bounds and its independent valid observations.
                  const remaining = logBy - Date.now(); assert(remaining > 0); assertRetained();
                  const assemblyLog = spawnSync('/usr/bin/journalctl', ['--no-pager', '--all', '--no-tail', '--output=json', '--boot=0',
                    '--grep=^CLIQ_ASSEMBLY_WORK_V1:',
                    `--since=${timestamp(storeFailureBinding.windowOpenedAt)}`, `--until=${timestamp(until)}`,
                    `_UID=${ledger.uid}`, `_PID=${storeFailureBinding.pid}`, '_TRANSPORT=stdout',
                    `_SYSTEMD_INVOCATION_ID=${storeFailureBinding.invocationId}`],
                  { env: environment, timeout: Math.min(5000, remaining), killSignal: 'SIGKILL', maxBuffer: 256 * 1024 });
                  try {
                    assert(Buffer.isBuffer(assemblyLog.stdout) && Buffer.isBuffer(assemblyLog.stderr));
                    scanBytes(assemblyLog.stdout); scanBytes(assemblyLog.stderr);
                    assert.equal(assemblyLog.error, undefined); assert.equal(assemblyLog.signal, null); assert.equal(assemblyLog.status, 0);
                    const assemblyWork = readInstalledAssemblyWorkJournal(new TextDecoder('utf-8', { fatal: true }).decode(assemblyLog.stdout),
                      { uid: ledger.uid, pid: storeFailureBinding.pid, invocationId: storeFailureBinding.invocationId });
                    assert(Date.now() < logBy, 'actual assembly work journal exceeded five seconds'); assertRetained();
                    if (assemblyWork) report.assemblyWorkDiagnostics = { diagnosticOnly: true, kind: 'observed',
                      source: 'actual_absent_original_supervisor_journal', preexistingProcessStartAndFullImageBound: true,
                      originalInvocationBound: true, originalPidObservedAbsent: true, cuts: assemblyWork.cuts };
                  } finally { assemblyLog.stdout?.fill(0); assemblyLog.stderr?.fill(0); }
                } catch { /* Incomplete assembly data cannot discard another original diagnostic or imply a successful join. */ }

              } catch { /* Preserve every original failure; a marker is never resource-join evidence. */ }
            }
          }
        });
        report.installedWritersJoined = true;
        if (serverAuthenticationObservation) report.serverAuthentication = serverAuthenticationObservation;
        if (storeFailureObservation) report.storeFailureDiagnostics = storeFailureObservation;
        if (assemblyWorkObservation) report.assemblyWorkDiagnostics = assemblyWorkObservation;
      }
    } catch (error) { cleanup.push(error); }
    try {
      if (daemon && daemonExit) {
        if (daemonPid && daemonStart) {
          assert.equal(await fixtureProcess(daemonPid, ledger.uid, daemon.pid), daemonStart);
          assert.equal(await readlink('/proc/' + daemonPid + '/exe'), '/usr/bin/gnome-keyring-daemon');
          process.kill(daemonPid, 'SIGTERM');
        } else if (daemon.exitCode === null && daemon.signalCode === null) daemon.kill('SIGTERM');
        await bounded(daemonExit, 10000, 'real Secret Service daemon did not join'); report.daemonJoined = true;
      }
    } catch (error) { cleanup.push(error); }
    if (cleanup.length) primary = new AggregateError([primary, ...cleanup].filter(Boolean), 'actual installed verifier resources did not join');
    if (!primary) {
      try {
        mark('complete_retained_secret_corpus');
        assert.equal(report.installedWritersJoined, true); assert.equal(report.daemonJoined, true);
        if (!options.provider) assert.equal(report.httpsJoined, true);
        const before = scanner.stats();
        beforeCorpus = Object.freeze({ streamsOpened: before.streamsOpened, bytesScanned: before.bytesScanned });
        scanStage = 'corpus';
        report.secretCorpus = await scanCredentialSecretCorpus({ stateRoot: recipe.stateRoot, uid: ledger.uid, evidenceDirs: [], scanner,
          ...(dailyJourney ? { scanInstalledClientData: true as const } : {}),
          ...(options.pr532 || mcpJourney ? { profile: 'whole_project_v2' as const } : {}) });
        assert.equal(report.secretCorpus.sqliteDatabasesScanned, 2); assert.equal(report.secretCorpus.evidenceDirectoriesScanned, dailyJourney ? 1 : 0);
        if (dailyJourney) assert.equal(report.secretCorpus.installedClientDataScanned, true);
        if (options.publicationRetirementStop) {
          assert.equal(report.delivery.preciseInFlightPublicationStopQualified, true); assert.equal(report.delivery.cleanupCrashQualified, false);
          assert.equal(report.publicationOriginalStop.stage, 'closure_verified');
          Object.assign(report.publicationOriginalStop, { stage: 'complete', qualified: true,
            preciseInFlightPublicationStopQualified: true, sameReplayAfterReconnect: true });
          report.preciseInFlightPublicationStopQualified = true;
        }
        if (options.publicationRetirementLate) {
          const late: InstalledPublicationLateDiagnostic = report.publicationLateResult;
          assert.equal(report.delivery.cleanupCrashQualified, true); assert.equal(late.stage, 'closure_verified');
          assert.equal(late.realPublicCutsQualified, true); assert.equal(late.interval?.hit, true);
          assert.equal(late.currentProcessLifetimeAndImageBound, true);
          assert.equal(late.oldTaskJoinedAndTimedOut, true); assert.equal(late.originalBackoffAndFreshNonceVerified, true);
          assert.equal(late.originalWaitUnchanged, true); assert.equal(late.resolutionBudgetDeltaZero, true);
          assert.equal(late.redispatchCount, 0); assert.equal(late.additionalModelPosts, 0);
          assert.equal(late.originalWorkerAndArenaIndependentlyAbsent, true); assert.equal(late.sameReplayAfterReconnect, true);
          Object.assign(late, { stage: 'complete', qualified: true, physicalLateCutQualified: true });
          report.latePublicationResultQualified = true; report.delivery.latePublicationResultQualified = true;
        }
        mark('complete');
      } catch (error) {
        if (error instanceof CredentialSecretCorpusError) {
          if (error.databaseFailure) report.secretCorpusDatabaseFailure = error.databaseFailure;
          if (error.corpusFailure) report.secretCorpusFailure = error.corpusFailure;
        } else if (error instanceof CredentialSecretScanError) {
          report.secretCorpusScanFailure = { code: error.code }; corpusScanFailureCode = error.code;
          secretCorpusScanProgress = readCredentialSecretCorpusScanProgress(error);
          if (secretCorpusScanProgress) report.secretCorpusScanProgress = secretCorpusScanProgress;
        }
        primary = error;
      }
    }
    if (primary) {
      report.qualified = false;
      if (report.permission) report.permission.qualified = false;
      if (report.mcp) { report.mcp.qualified = false;
        if ('staticStdioProfileQualified' in report.mcp) report.mcp.staticStdioProfileQualified = false; }
      if (options.publicationRetirementStop) {
        report.preciseInFlightPublicationStopQualified = false;
        if (report.delivery) report.delivery.preciseInFlightPublicationStopQualified = false;
        if (report.publicationOriginalStop) Object.assign(report.publicationOriginalStop,
          { qualified: false, preciseInFlightPublicationStopQualified: false });
      }
      if (options.publicationRetirementLate) {
        report.latePublicationResultQualified = false;
        if (report.delivery) report.delivery.latePublicationResultQualified = false;
        if (report.publicationLateResult) Object.assign(report.publicationLateResult, { qualified: false, physicalLateCutQualified: false });
      }
      const frames: Array<{ file: string; line: number; column: number }> = [];
      const failureKinds: Array<{ kind: 'assertion' } | { kind: 'sqlite'; primaryCode: number } |
        { kind: 'installed_verifier_outcome'; stage: InstalledVerifierOutcomeError['diagnosticStage'] } |
        { kind: 'installed_delivery_outcome'; stage: InstalledDeliveryOutcomeError['diagnosticStage'] } |
        InstalledClientConsumerDeadlineError['diagnostic'] | InstalledClientDriverError['diagnostic']> = [];
      const errors: unknown[] = [...responderErrors, primary];
      for (let index = 0; index < 8 && errors.length; index++) {
        const error = errors.shift(); if (!(error instanceof Error)) continue;
        const diagnostic = error as Error & { code?: unknown; errcode?: unknown };
        if (error instanceof InstalledClientConsumerDeadlineError || error instanceof InstalledClientDriverError) failureKinds.push(error.diagnostic);
        else if (error instanceof InstalledProviderJourneyError) report.providerProgress = { diagnosticOnly: true, stage: error.stage, cuts: error.progress };
        else if (error instanceof InstalledVerifierOutcomeError) failureKinds.push({ kind: 'installed_verifier_outcome', stage: error.diagnosticStage });
        else if (error instanceof InstalledDeliveryOutcomeError) failureKinds.push({ kind: 'installed_delivery_outcome', stage: error.diagnosticStage });
        else if (diagnostic.code === 'ERR_ASSERTION') failureKinds.push({ kind: 'assertion' });
        else if (diagnostic.code === 'ERR_SQLITE_ERROR' && typeof diagnostic.errcode === 'number' && Number.isSafeInteger(diagnostic.errcode) &&
            diagnostic.errcode >= 0 && diagnostic.errcode <= 65535) failureKinds.push({ kind: 'sqlite', primaryCode: diagnostic.errcode & 0xff });
        for (const match of (error.stack ?? '').matchAll(/\b(qualify-installed-verifier-journey|qualify-installed-delivery-journey|qualify-installed-permission-journey|installed-permission-journey|installed-permission-result|installed-permission-evidence|installed-node-journey|installed-pr532-journey|installed-delivery-journey|installed-delivery-result|installed-verifier-result|installed-tools-result|installed-tools-stop|installed-skills|installed-guest-package|installed-supervisor-package|installed-model-package|installed-read-control|installed-client-consumer|installed-enroll-diagnostic|installed-worker-lease|installed-publication-recovery|installed-publication-crash-observer|installed-publication-stop-result|installed-publication-journal|installed-publication-retirement|installed-publication-late-result)\.ts:([1-9][0-9]{0,6}):([1-9][0-9]{0,6})/gu)) {
          if (match[1] === 'installed-publication-late-result' && !options.publicationRetirementLate) continue;
          if (frames.length < 8) frames.push({ file: match[1]! + '.ts', line: Number(match[2]), column: Number(match[3]) });
        }
        if (error instanceof AggregateError) errors.unshift(...error.errors.slice(0, 4));
      }
      report.error = { diagnosticOnly: true, kind: dailyJourney ? 'installed_daily_journey_failed' : options.provider ? 'installed_provider_journey_failed'
        : mcpJourney ? 'installed_mcp_journey_failed' : journeyKind === 'permission' ? 'installed_permission_journey_failed'
        : journeyKind === 'verifier' ? 'installed_verifier_journey_failed' : 'installed_delivery_journey_failed', sourceFrames: frames, failureKinds };
    }
    let publication: Buffer;
    try {
      scanStage = 'report';
      const bytes = Buffer.from(JSON.stringify(report, null, 2) + '\n'); scanBytes(bytes); bytes.fill(0); scanner.close();
      report.secretOutputScan = scanner.stats(); publication = Buffer.from(JSON.stringify(report, null, 2) + '\n');
    } catch {
      scanner.close(); report.qualified = false; primary ??= new Error('credential secret scan refused');
      let secretScanFailure: CredentialSecretScanFailureDiagnostic | undefined;
      try { secretScanFailure = copyCredentialSecretScanFailureDiagnostic({ diagnosticOnly: true,
        firstFailureStage, beforeCorpus, corpusScanFailureCode }); }
      catch { /* Diagnosis cannot replace or expose the original failed report. */ }
      publication = Buffer.from(JSON.stringify({ diagnosticOnly: true, qualified: false, phase: 'secret_scan_or_report_failure',
        secretOutputScan: scanner.stats(), ...(secretScanFailure ? { secretScanFailure } : {}),
        ...(secretCorpusScanProgress ? { secretCorpusScanProgress } : {}) }) + '\n');
    }
    secret.fill(0); password.fill(0);
    try { await writeFile(recipe.reportFile, publication, { flag: 'wx', mode: 0o644 }); } finally { publication.fill(0); }
  }
  if (primary) throw new Error(dailyJourney ? 'actual normal installed daily journey failed; inspect the closed diagnostic report' : options.provider ? 'actual installed provider journey failed; inspect the closed diagnostic report'
    : mcpJourney ? 'actual installed MCP journey failed; inspect the closed diagnostic report'
    : journeyKind === 'permission' ? 'actual installed ordinary permission journey failed; inspect the closed diagnostic report'
    : journeyKind === 'verifier' ? 'actual installed verifier journey failed; inspect the closed diagnostic report'
    : 'actual installed Delivery journey failed; inspect the closed diagnostic report');
}


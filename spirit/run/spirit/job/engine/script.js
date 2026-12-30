'use strict';

const fs = require('fs');
const path = require('path');
const child_process = require('child_process');
const { EventEmitter } = require('events');
const { monitorEventLoopDelay } = require('perf_hooks');
const limits = spirit.requireScript('spirit/limits/script.js');
const time = spirit.requireScript('spirit/time/script.js');
const coreFiles = spirit.requireScript('spirit/fs/coreFiles/script.js');
const appAdapter = spirit.requireScript('spirit/app/adapter/script.js');
const auth = spirit.requireScript('spirit/relayAuth/script.js');

const MAX_LOG_ENTRIES = 200;
const DEFAULT_STATS_INTERVAL_MS = 2000;

const TERMINAL_STATUSES = new Set(['completed', 'failed', 'cancelled', 'stopped']);

function installJobs(port, given) {
  const deps = given || {};
  const spawnOf = typeof deps.spawn === 'function' ? deps.spawn : child_process.spawn;
  const everyOf = typeof deps.setInterval === 'function' ? deps.setInterval : setInterval;

  const jobsMap = new Map();
  const events = new EventEmitter();
  events.setMaxListeners(0);

  function createJob(kind, id, initialData, module) {
    const old = jobsMap.get(id);
    if (old && !TERMINAL_STATUSES.has(old.status)) {
      const e = new Error(id + ' is already running');
      e.refusal = 'already-running';
      throw e;
    }
    const now = Date.now();
    const job = {
      id: id,
      kind: kind,
      status: kind === 'permanent' ? 'running' : 'pending',
      createdAt: now,
      updatedAt: now,
      log: [{ timestamp: now, message: 'job created' }],
      data: initialData || {},
    };
    if (module) job.module = module;
    jobsMap.set(id, job);
    events.emit('job-updated', job);
    return job;
  }
  function ownJob(id) {
    const job = jobsMap.get(id);
    if (job && job.kind === 'permanent' && !TERMINAL_STATUSES.has(job.status)) return job;
    return createJob('permanent', id, {});
  }
  const newsKept = new Map();
  function ownNews(id, kind, data) {
    const job = ownJob(id);
    const kept = newsKept.get(id) || {};
    kept[kind] = data;
    newsKept.set(id, kept);
    job.data = data;
    job.updatedAt = Date.now();
    events.emit('job-updated', job);
    return job;
  }
  function newsOf(job) {
    const kept = job ? newsKept.get(job.id) : null;
    if (!kept) return job ? [job] : [];
    return Object.keys(kept).map(function (kind) { return Object.assign({}, job, { data: kept[kind] }); });
  }

  function appendLog(job, message) {
    job.log.push({ timestamp: Date.now(), message: message });
    if (job.log.length > MAX_LOG_ENTRIES) {
      job.log.splice(0, job.log.length - MAX_LOG_ENTRIES);
    }
  }

  function updateJob(id, patch) {
    const job = jobsMap.get(id);
    if (!job) return null;
    if (TERMINAL_STATUSES.has(job.status)) return null;

    patch = patch || {};

    if (patch.app && typeof patch.app === 'object' && Buffer.byteLength(JSON.stringify(patch.app), 'utf8') > limits.PAYLOAD_MAX) return null;

    if (patch.status) {
      job.status = patch.status;
    }

    if (patch.data) {
      Object.assign(job.data, patch.data);
      if (typeof patch.data.debug === 'boolean') keepDebug(job, patch.data.debug);
    }

    if (typeof patch.logMessage === 'string') {
      appendLog(job, patch.logMessage);
    }

    if (patch.app && typeof patch.app === 'object' && !Array.isArray(patch.app)) {
      job.app = patch.app;
    }

    job.updatedAt = Date.now();

    if (patch.status && TERMINAL_STATUSES.has(patch.status)) {
      const durationMs = job.updatedAt - job.createdAt;
      appendLog(job, 'Job ' + job.status + ' at ' + time.local(job.updatedAt) +
        ', running for ' + spirit.formatTime(durationMs));
    }

    events.emit('job-updated', job);

    if (job.kind === 'process' && (job.status === 'completed' || job.status === 'cancelled')) deleteJob(id);
    return job;
  }

  function getJob(id) {
    return jobsMap.get(id) || null;
  }

  function listJobs() {
    return Array.from(jobsMap.values());
  }

  const runEnds = new Map();
  function runEnded(id) {
    const ended = runEnds.get(id);
    runEnds.delete(id);
    return ended || Promise.resolve();
  }

  function cancelJob(id) {
    const job = jobsMap.get(id);
    if (!job) return null;
    if (TERMINAL_STATUSES.has(job.status)) return job;
    if (typeof job._stopRun === 'function') {
      runEnds.set(id, job._stopRun());
      job._stopRun = null;
      return updateJob(id, { logMessage: 'cancelled', app: { job: { state: 'cancelled', text: 'cancelled' } } });
    }
    if (typeof job._stop === 'function') job._stop();
    const nextStatus = job.kind === 'permanent' ? 'stopped' : 'cancelled';
    return updateJob(id, { status: nextStatus, logMessage: 'cancelled' });
  }

  function deleteJob(id) {
    const job = jobsMap.get(id);
    if (!job) return false;
    if (!TERMINAL_STATUSES.has(job.status)) return false;
    jobsMap.delete(id);
    events.emit('job-deleted', id);
    return true;
  }

  function fsDataset() { return spirit.requireScript('spirit/fs/dataset/script.js'); }

  function launch(job, command, args, cwd) {
    const child = spawnOf(command, args || [], {
      cwd: cwd,
      env: Object.assign({}, process.env, {
        SPIRIT_JOB_ID: job.id,
        SPIRIT_CALLBACK_URL: 'http://localhost:' + port + '/spirit',
      }),
      stdio: spirit.debugLog() ? ['ignore', 'pipe', 'pipe', 'ipc'] : ['ignore', 'ignore', 'pipe', 'ipc'],
      windowsHide: true,
    });
    child.errTail = [];
    [child.stdout, child.stderr].forEach(function (stream) {
      if (!stream) return;
      stream.setEncoding('utf8');
      stream.on('data', function (text) {
        String(text).split(/\r?\n/).forEach(function (line) {
          if (!line) return;
          if (stream === child.stderr) keepTail(child.errTail, line);
          if (spirit.debugLog()) appendLog(job, line);
        });
      });
    });
    updateJob(job.id, { status: 'running', data: { pid: child.pid } });
    return child;
  }

  const ERR_TAIL_LINES = 20;
  const ERR_TAIL_BYTES = 4096;
  function keepTail(tail, line) {
    tail.push(line);
    while (tail.length > ERR_TAIL_LINES || (tail.length > 1 && Buffer.byteLength(tail.join('\n'), 'utf8') > ERR_TAIL_BYTES)) tail.shift();
  }
  function tellTail(job, child, code) {
    if (code === 0 || spirit.debugLog() || !child || !child.errTail || !child.errTail.length) return;
    appendLog(job, 'its error output before it ended:');
    child.errTail.forEach(function (line) { appendLog(job, line); });
  }
  function noteCrash(p, child, code, signal, startedAt) {
    const crashFile = spirit.requireScript('spirit/crashFile/script.js');
    const dir = appState(p.root, p.dir);
    const was = crashFile.read(dir);
    if (was && Number(was.at) >= startedAt) return;
    try { crashFile.write(dir, { error: 'ended with ' + (signal ? 'signal ' + signal : 'code ' + code) + ', no uncaught error of its own', stack: ((child && child.errTail) || []).join('\n'), pid: (child && child.pid) || 0 }); } catch (e) {  }
  }
  const RESTART_MIN_MS = 1000;
  const RESTART_MAX_MS = 60000;
  const STEADY_MS = 60000;
  function startServerJob(command, args, options) {
    options = options || {};
    const operated = options.operated === 'user' ? 'user' : 'node';
    const restart = operated === 'node';
    const p = appOf(appScriptOf(args, options.cwd), options.cwd);
    const route = p ? idOf(p.dir) : '';
    const job = createJob('server', route, {
      command: command,
      args: args || [],
      operated: operated,
      restarts: 0,
      exitCode: null,
    }, route);
    let child = null;
    let stopped = false;
    let wait = 0;
    let timer = null;

    function run() {
      timer = null;
      if (stopped) return;
      const startedAt = Date.now();
      try {
        child = launch(job, command, args, options.cwd);
      } catch (e) {
        updateJob(job.id, { status: 'failed', data: { error: String(e) } });
        return;
      }
      child.on('error', function (err) { appendLog(job, 'could not start: ' + String(err)); });
      child.on('exit', function (code, signal) {
        if (stopped) { child = null; return; }
        tellTail(job, child, code);
        if (code !== 0 && p) noteCrash(p, child, code, signal, startedAt);
        child = null;
        if (!restart) {
          stopped = true;
          updateJob(job.id, { status: code === 0 ? 'completed' : 'failed', data: { exitCode: code },
            logMessage: 'exited with code ' + code });
          return;
        }
        if (Date.now() - startedAt >= STEADY_MS) wait = 0;
        const current = getJob(job.id);
        updateJob(job.id, {
          status: 'pending',
          data: { exitCode: code, restarts: ((current && current.data.restarts) || 0) + 1 },
          logMessage: 'exited with code ' + code + ', starting again in ' + Math.round(wait / 1000) + 's',
        });
        timer = setTimeout(run, wait);
        wait = wait ? Math.min(wait * 2, RESTART_MAX_MS) : RESTART_MIN_MS;
      });
    }

    job._stop = function () {
      stopped = true;
      if (timer) clearTimeout(timer);
      if (child) child.kill();
    };
    run();
    return job;
  }

  function appState(root, dir) { return path.join(root, ...spirit.statePath(dir).split('/')); }
  function idOf(dir) { return spirit.dottedPath(dir); }
  function factsOf(root, dir) { return coreFiles.appFacts(path.resolve(root, '..', '..'), dir); }
  function serverScriptOf(root, dir) { return dir + '/server/script.js'; }
  function cgiScriptOf(root, dir) { return dir + '/cgi/script.js'; }
  function appActive(root, dir) { return spirit.requireScript('spirit/app/manager/script.js').isActive(root, dir); }
  function appServes(root, dir) {
    const facts = factsOf(root, dir);
    return !!(facts && facts.server === true) && appActive(root, dir);
  }
  const LAUNCHER = 'spirit/server/script.js';
  const OWN_LAUNCHER = path.resolve(spirit.runRoot, LAUNCHER);
  function sameFile(a, b) { return process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b; }
  function appScriptOf(args, cwd) {
    const a = args || [];
    return typeof a[0] === 'string' && sameFile(path.resolve(cwd || process.cwd(), a[0]), OWN_LAUNCHER) && a[1] === '--app' ? a[2] : a[0];
  }
  function appServerArgs(rootDir, script) { return [LAUNCHER, '--app', script]; }
  function appOf(script, cwd) {
    if (typeof script !== 'string' || !/\.js$/.test(script)) return null;
    const abs = path.resolve(cwd || process.cwd(), script);
    const root = spirit.runRoot;
    const rel = path.relative(root, abs).split(path.sep).join('/');
    if (!rel || rel.indexOf('..') === 0 || path.isAbsolute(rel)) return null;
    const m = /^(.+)\/(server|cgi)\/script\.js$/.exec(rel);
    const dir = m ? m[1] : '';
    if (!dir || !((fsDataset().file(dir) || {}).app === true)) return null;
    return { root: root, dir: dir };
  }
  function refused(code, text, name) {
    const e = new Error(text);
    e.refusal = code;
    if (name) e.process = name;
    return e;
  }
  function startJob(command, args, options) {
    options = options || {};
    const p = appOf(appScriptOf(args, options.cwd), options.cwd);
    const own = (command === process.execPath || command === 'node') && !!p && path.relative(spirit.runRoot, p.root) === '';
    if (!own) throw refused('not-a-process', 'only an app\'s own script of this node starts');
    throw refused('process-not-included', 'process not included on this node: ' + idOf(p.dir) + ' (a cgi app is run by its verb run)', idOf(p.dir));
  }

  const nodeServers = new Map();
  let serverHost = null;
  function startAppServer(rootDir, client, dir) {
    const script = serverScriptOf(rootDir, dir);
    if (!inTree(script)) return null;
    const values = {};
    const pipe = appAdapter.pipePathFor(rootDir, dir, process.platform);
    const state = path.join(appState(rootDir, dir), 'data');
    try { fs.mkdirSync(state, { recursive: true }); } catch (e) {  }
    const args = appServerArgs(rootDir, script).concat([JSON.stringify(values), '--pipe', pipe, '--state', state], nodeArgOf(rootDir));
    args.push('--debug', String(appDebug(rootDir, dir)));
    appArgs.set(dir, args);
    const job = startServerJob(process.execPath, args, { operated: 'node' });
    nodeServers.set(dir, job);
    if (client && typeof client.register === 'function') client.register(idOf(dir), pipe);
    return job;
  }
  function nodeArgOf(rootDir) {
    const me = auth.loadIdentity(rootDir);
    const owner = auth.loadOwner(rootDir, function () {});
    return ['--node', JSON.stringify({
      name: String(me.name || ''), publicKey: String(me.publicKey),
      ownerKey: owner && owner !== String(me.publicKey) ? owner : '',
    })];
  }
  const ONE_SHOT_END_MS = 2000;
  const endTimers = new Map();
  const oneShots = new Map();
  function appOneShot(root, dir, anyState) {
    const facts = factsOf(root, dir);
    return !!facts && facts.cgi === true && (anyState === true || appActive(root, dir));
  }
  function startOneShot(rootDir, client, dir) {
    if (!client || typeof client.registerOneShot !== 'function') return null;
    const script = cgiScriptOf(rootDir, dir);
    const route = idOf(dir);
    const old = getJob(route);
    const job = old && !TERMINAL_STATUSES.has(old.status) ? old : createJob('server', route, { oneShot: true, command: process.execPath, args: appServerArgs(rootDir, script) }, route);
    updateJob(job.id, { status: 'running' });
    const state = path.join(appState(rootDir, dir), 'data');
    try { fs.mkdirSync(state, { recursive: true }); } catch (e) {  }
    const pipe = appAdapter.pipePathFor(rootDir, dir, process.platform);
    const start = function () {
      if (process.platform !== 'win32') { try { fs.rmSync(pipe, { force: true }); } catch (e) {  } }
      const args = appServerArgs(rootDir, script).concat(['{}', '--pipe', pipe, '--state', state], nodeArgOf(rootDir), ['--debug', String(appDebug(rootDir, dir))]);
      const child = launch(job, process.execPath, args, rootDir);
      job._stopRun = function () {
        const ended = child.exitCode !== null || child.signalCode !== null ? Promise.resolve() : new Promise(function (r) { child.once('exit', function () { r(); }); });
        try { child.kill(); } catch (e) {  }
        return ended;
      };
      job._runAlive = true;
      if (endTimers.has(job.id)) { clearTimeout(endTimers.get(job.id)); endTimers.delete(job.id); }
      if (job.app && job.app.job && job.app.job.state === 'end') updateJob(job.id, { app: {} });
      child.on('exit', function (code) {
        job._runAlive = false;
        if (endTimers.has(job.id)) clearTimeout(endTimers.get(job.id));
        endTimers.set(job.id, setTimeout(function () {
          endTimers.delete(job.id);
          if (job._runAlive) return;
          const now = getJob(job.id);
          const said = now && now.app && now.app.job ? String(now.app.job.state || '') : '';
          if (now && ['end', 'done', 'failed', 'cancelled'].indexOf(said) === -1) updateJob(job.id, { app: { job: { state: 'end' } } });
        }, ONE_SHOT_END_MS));
        if (child.killed || typeof code !== 'number') return;
        updateJob(job.id, { data: { exitCode: code } });
      });
      return child;
    };
    if (!client.registerOneShot(idOf(dir), pipe, start)) { cancelJob(job.id); return null; }
    oneShots.set(dir, job);
    return job;
  }
  function stopOneShot(client, dir) {
    const job = oneShots.get(dir);
    oneShots.delete(dir);
    if (client && typeof client.serve === 'function') client.serve(idOf(dir), false);
    if (job && typeof job._stopRun === 'function') { job._stopRun(); job._stopRun = null; }
    if (job) cancelJob(job.id);
  }
  function rememberOneShot(rootDir, client, dir) {
    if (!client || typeof client.registerOneShot !== 'function') return;
    const pipe = appAdapter.pipePathFor(rootDir, dir, process.platform);
    if (client.registerOneShot(idOf(dir), pipe, function () { return null; })) client.serve(idOf(dir), false);
  }

  function inTree(rel) { return !!fsDataset().file(rel); }
  function appFolders() {
    const files = fsDataset().files();
    return Object.keys(files).filter(function (p) { return files[p].kind === 'folder' && files[p].app === true; }).sort();
  }
  function startNodeServers(rootDir, client) {
    serverHost = { rootDir: rootDir, client: client };
    const apps = appFolders();
    apps.filter(function (dir) { return appOneShot(rootDir, dir, true); }).forEach(function (dir) {
      if (appActive(rootDir, dir)) startOneShot(rootDir, client, dir); else rememberOneShot(rootDir, client, dir);
    });
    return apps.filter(function (dir) { return appServes(rootDir, dir); })
      .map(function (dir) { return startAppServer(rootDir, client, dir); })
      .filter(Boolean);
  }
  const appArgs = new Map();
  function appDebug(root, dir) {
    try { return JSON.parse(fs.readFileSync(path.join(appState(root, dir), 'node.json'), 'utf8')).debug === true; } catch (e) { return false; }
  }
  function keepDebug(job, on) {
    if (job.kind !== 'server' || !serverHost) return;
    const dir = appFolders().filter(function (d) { return idOf(d) === String(job.module || ''); })[0];
    if (!dir) return;
    const file = path.join(appState(serverHost.rootDir, dir), 'node.json');
    let state = {};
    try { state = JSON.parse(fs.readFileSync(file, 'utf8')) || {}; } catch (e) { state = {}; }
    if ((state.debug === true) === (on === true)) return;
    state.debug = on;
    try { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(state, null, 2) + '\n'); } catch (e) {  }
    const args = appArgs.get(dir);
    const at = args ? args.indexOf('--debug') : -1;
    if (at !== -1) args[at + 1] = String(on);
  }
  function followApp(rootDir, dir) {
    if (!serverHost || path.resolve(serverHost.rootDir) !== path.resolve(rootDir)) return;
    const oneShot = appOneShot(rootDir, dir);
    if (oneShot && !oneShots.has(dir)) startOneShot(rootDir, serverHost.client, dir);
    else if (!oneShot && oneShots.has(dir)) stopOneShot(serverHost.client, dir);
    const job = nodeServers.get(dir);
    const now = job && getJob(job.id);
    const live = !!now && !TERMINAL_STATUSES.has(now.status);
    const want = appServes(rootDir, dir);
    if (want && !live) startAppServer(rootDir, serverHost.client, dir);
    else if (!want && live) { cancelJob(job.id); nodeServers.delete(dir); if (typeof serverHost.client.serve === 'function') serverHost.client.serve(idOf(dir), false); }
  }

  function startStatsJob(options) {
    options = options || {};
    const intervalMs = options.intervalMs || DEFAULT_STATS_INTERVAL_MS;
    const requestCounters = options.requestCounters || { total: 0, byMethod: {}, byStatusClass: {} };

    const job = ownJob('spirit');

    const histogram = monitorEventLoopDelay({ resolution: 10 });
    histogram.enable();
    let lastCpuUsage = process.cpuUsage();
    let lastTickTime = Date.now();

    function tick() {
      const now = Date.now();
      const elapsedMs = now - lastTickTime;
      const cpuDelta = process.cpuUsage(lastCpuUsage);
      lastCpuUsage = process.cpuUsage();
      lastTickTime = now;

      const jobCounts = { total: 0, byStatus: {} };
      listJobs().forEach(function(j) {
        jobCounts.total++;
        jobCounts.byStatus[j.status] = (jobCounts.byStatus[j.status] || 0) + 1;
      });

      const filesystem = { files: 0, folders: 0, byMimeType: {} };
      {
        fsDataset().entries().forEach(function(entry) {
          if (entry.kind === 'folder') {
            filesystem.folders++;
          } else {
            filesystem.files++;
            const ext = path.extname(entry.name).toLowerCase();
            const mimeType = spirit.MIME_TYPES[ext] || 'application/octet-stream';
            filesystem.byMimeType[mimeType] = (filesystem.byMimeType[mimeType] || 0) + 1;
          }
        });
      }

      ownNews('spirit', 'stats', {
        stats: {
          timestamp: now,
          memory: process.memoryUsage(),
          eventLoop: {
            meanMs: histogram.mean / 1e6,
            maxMs: histogram.max / 1e6,
            p99Ms: histogram.percentile(99) / 1e6,
          },
          cpu: { percent: elapsedMs > 0 ? (cpuDelta.user + cpuDelta.system) / 1000 / elapsedMs * 100 : 0 },
          uptimeSeconds: process.uptime(),
          requests: requestCounters,
          jobs: jobCounts,
          filesystem: filesystem,
          sseConnections: events.listenerCount('job-updated'),
        },
      });
      histogram.reset();
    }

    tick();
    const timer = setInterval(tick, intervalMs);

    job._stop = function() {
      clearInterval(timer);
      histogram.disable();
    };

    return job;
  }

  const alive = everyOf(function () {
    jobsMap.forEach(function (job) { if (job.status === 'running' && !(job.data && job.data.oneShot && !job._runAlive) && !(job.app && job.app.job && ['end', 'done', 'failed', 'cancelled'].indexOf(String(job.app.job.state)) !== -1)) events.emit('job-alive', { id: job.id, alive: true }); });
  }, 1000);
  if (typeof alive.unref === 'function') alive.unref();

  return {
    events: events,
    createJob: createJob,
    ownJob: ownJob,
    ownNews: ownNews,
    newsOf: newsOf,
    updateJob: updateJob,
    getJob: getJob,
    listJobs: listJobs,
    cancelJob: cancelJob,
    runEnded: runEnded,
    deleteJob: deleteJob,
    startServerJob: startServerJob,
    followApp: followApp,
    startJob: startJob,
    startNodeServers: startNodeServers,
    startStatsJob: startStatsJob,
  };
}
module.exports = { installJobs: installJobs };

export const projects = [
  {
    name: 'RouteProof', repo:'RouteProof', categories:['networks'], label:'Network validation',
    stack:['Python','FastAPI','IPv4','VLANs'],
    intro:'A campus network simulator that finds routing and access policy failures before a configuration change goes live.',
    demo:'https://routeproof.murshidbinsiraj.workers.dev/', evidence:'docs/CHANGE_GATE.md', evidenceText:'Reproduce the failure',
    problem:'Removing a backup return route passed all seven checks on a healthy network. A failure on the primary link exposed a problem that a single connectivity test missed.',
    approach:'I compared two campus configurations under the same simulated faults. The model traces requests and replies independently, checks DNS dependencies, and distinguishes an intentional access denial from an outage.',
    result:'In the proposed network, losing the primary cable broke DNS and exam portal access for both labs. Replies stopped at Core R2. Restoring the route to the labs brought the result back from 3/7 to 7/7 while the primary link was still down.',
    caption:'The diagram is a simplified replay of the Meridian Campus fixture.',
  },
  {
    name:'RelayFlow', repo:'RelayFlow', categories:['networks'], label:'Secure file transfer',
    stack:['C++17','TCP','TLS 1.3','SQLite'],
    intro:'A secure file transfer tool that resumes after a crash. In eight local restart tests, every recovered file matched the original.',
    demo:'https://relayflow-lab.onrender.com/', evidence:'benchmarks/PIPELINING.md', evidenceText:'Check the benchmarks',
    problem:'A receiver can store part of a file, then crash before the sender gets an acknowledgement. The sender has to determine which bytes are safe to skip.',
    approach:'I built a Linux client and server with mutual TLS, bounded transfers, and persistent SQLite checkpoints. The receiver verifies each chunk, and both sides check the final file digest.',
    result:'Across eight restart trials with 4 MiB files on Linux loopback, the client skipped the saved 64 KiB each time. The recovered files matched the original SHA-256 digest. The demo opens with recorded results. After inactivity, the live engine can take a minute or longer to start.',
  },
  {
    name:'VerifyFlow', repo:'agentic-ai', categories:['backend','ai'], label:'Payment verification',
    stack:['Python','FastAPI','PostgreSQL'],
    intro:'An invoice review tool that flags changes to vendor payment details. I tested its decisions against 52 synthetic invoices.',
    demo:'https://agentic-ai-two-zeta.vercel.app/', evidence:'verifyflow/data/evaluation/benchmark_report.json', evidenceText:'Inspect the 52 cases',
    problem:'A familiar-looking invoice can include a different account number. An investigator needs to know exactly which details changed and what evidence supports the decision.',
    approach:'The FastAPI service checks synthetic vendor histories, sender domains, and payment details. A separate policy evaluates the evidence. An idempotency key prevents a lost response from creating a duplicate investigation.',
    result:'On a controlled set of 52 synthetic invoices, the service matched all expected decisions. Of the 22 critical cases, 13 went to human review and 9 were put on hold. The demo uses simulated payments.',
  },
  {
    name:'GovChain', repo:'govchain-backend', categories:['backend'], label:'Civic infrastructure',
    stack:['Node.js','Express','PostgreSQL'],
    intro:'A civic reporting API that gave 50 simultaneous reports distinct tracking IDs and a matching audit record for each.',
    demo:'https://govchain-self.vercel.app/', evidence:'tests/database_integration.test.js#L508-L537', evidenceText:'See the integration test',
    problem:'Two residents can submit reports at the same time. Each needs a distinct tracking ID, and every committed report needs an audit event.',
    approach:'I used database constraints, retries, and transactional writes in PostgreSQL. Duplicate submissions can replay the existing result, while a changed request using the same key is rejected.',
    result:'A test with 50 simultaneous reports produced 50 distinct tracking IDs and 50 audit events in a disposable database. Forcing an audit write to fail also rolled back the corresponding report.',
  },
  {
    name:'DataForge', repo:'dataforge', categories:['ai'], label:'Associative memory',
    stack:['TypeScript','Next.js','Vitest'],
    intro:'How similar can two patterns get before a memory mixes them up? Adjust the overlap and compare recall under two learning rules.',
    demo:'https://murshid-cse.github.io/dataforge/', evidence:'docs/retrieval-experiment.csv', evidenceText:'Inspect the measurements',
    problem:'How accurately can a fixed-size memory recall stored values when their input patterns start to overlap?',
    approach:'I compared Hebbian and delta updates on identical synthetic data. The lab keeps each run reproducible with a seed, exposes the memory matrix, and exports retrieval scores for comparison.',
    result:'At 32 dimensions, 32 associations, and a 0.7 overlap setting, mean per-coordinate squared error across ten seeds was 0.45029 for Hebbian updates and 0.03917 for delta updates with a learning rate of 1. These figures describe recall on that synthetic dataset.',
  }
]

export const prototypes = [
  {
    name:'Pair Notes', categories:['backend'], label:'Offline collaboration',
    stack:['IndexedDB','Version checks','Idempotency'],
    intro:'A shared notebook that keeps a local draft when the connection drops and protects newer edits during a retry.',
    problem:'A lost response can make a successful save look like a failure. Retrying without checking could overwrite a collaborator’s newer version.',
    approach:'I kept local drafts in IndexedDB, attached version checks to writes, and gave each save a stable ID. A retry can then refer to the original operation.',
    result:'In staging, I tested draft recovery after a network outage, edits to the same version and lost responses after a save.',
    caption:'Private prototype. The diagram illustrates a sync cycle with a dropped response.'
  },
  {
    name:'SafeWalk', categories:['iot'], label:'Embedded sensing',
    stack:['ESP32','C++','I²C'],
    intro:'An ESP32 wearable prototype that reads motion sensors over I²C and checks for a sequence of movement, impact and stillness.',
    problem:'A single spike in a motion sensor can occur in everyday use. The device needs to distinguish a brief jolt from a longer sequence of events.',
    approach:'The firmware reads samples on the I²C bus and tracks changes over time. The detection logic uses a sequence of movement, impact and stillness before triggering the alert controls.',
    result:'I wrote tests for the detection logic, calibration and alert controls. Field validation is still ahead.',
    caption:'Private prototype. The bus activity and sensor readings here are illustrative.'
  }
]

const visual = [
  ['routeproof','#50d9ff','Mesh failover','Check campus routing changes under simulated link failures.',[
    ['7/7 checks pass','Primary link online','Cut primary link'],
    ['3/7 checks pass','Backup return route missing','Restore return route'],
    ['7/7 checks pass','Traffic uses the backup link','Reset lab']]],
  ['relayflow','#b39aff','Transfer pipeline','Resume a secure transfer from the last verified chunk.',[
    ['Transfer in progress','Chunks in flight','Stop receiver'],
    ['Receiver offline','64 KiB checkpoint saved','Restart receiver'],
    ['Transfer resumed','Saved bytes skipped','Reset transfer']]],
  ['verifyflow','#4ce9bb','Policy inspection','Spot changes in invoice payment details before funds move.',[
    ['Vendor details match','Invoice passes review','Switch account'],
    ['Payment on hold','Account differs from records','Restore account']]],
  ['govchain','#ffb663','Request routing','Keep civic reports and audit records consistent under concurrent writes.',[
    ['Report committed','Tracking ID and event stored','Retry request'],
    ['Result replayed','Original tracking ID returned','Fail audit write'],
    ['New report rolled back','No partial records saved','Reset requests']]],
  ['dataforge','#ed98ee','Signal propagation','Compare two learning rules as stored patterns overlap.',[
    ['Distinct inputs','Two separate signal paths','Increase overlap'],
    ['Overlapping inputs','Shared connections light up','Separate inputs']]],
  ['pair-notes','#80baff','Offline sync','Recover drafts and retry saves across dropped connections.',[
    ['Draft in sync','Both copies agree','Drop response'],
    ['Save unconfirmed','Server has the edit','Retry same save'],
    ['Save confirmed','No duplicate write','Reset sync']]],
  ['safewalk','#93edad','Sensor bus','Follow motion samples from an I²C sensor to an ESP32.',[
    ['Sampling motion','I²C bus active','Simulate impact'],
    ['Impact detected','Waiting for stillness','Simulate stillness'],
    ['Alert triggered','Sequence complete','Reset sensor']]]
]
export const portfolio=[...projects,...prototypes].map((project,i)=>{
  const [slug,color,transition,summary,stages]=visual[i]
  return {...project,slug,color,transition,summary,stages,number:i+1,hash:'#work/'+slug}
})

export const experience = [
  ['May – Jun 2026','Full Stack Web Development Intern','Postulate Info Tech','Built a tailoring management app with Google sign-in through Supabase. I scoped customer and order queries to the signed-in account and guarded against duplicate updates. I also connected an Ionic and Angular app to MySQL through a REST API.'],
  ['Nov – Dec 2025','AI, Machine Learning & Data Analytics Intern','NoviTech R&D','Completed an internship program covering artificial intelligence, machine learning, and data analytics.'],
  ['Nov 2025','Software Development Intern','Codentrix Technologies','Built three responsive e-commerce pages and connected sign-in, product, and shopping cart routes to server templates for desktop and mobile browsers.'],
  ['Jul – Sep 2025','IoT Cloud Engineer Virtual Intern','EduSkills Foundation','Completed a virtual internship focused on cloud connectivity for Internet of Things devices.'],
  ['Apr – Jun 2025','Generative AI Virtual Intern','EduSkills Foundation','Completed the EduSkills virtual internship program in generative AI.']
]

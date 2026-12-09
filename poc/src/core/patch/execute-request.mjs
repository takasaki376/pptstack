import fs from 'node:fs';import {executeTransaction} from './transaction.mjs';
const req=JSON.parse(fs.readFileSync(process.argv[2]));const r=executeTransaction(req);console.log(JSON.stringify(r));process.exitCode=r.exit_code;

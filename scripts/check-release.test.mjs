import {test} from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync,execFileSync} from 'node:child_process'
import {chmodSync,mkdtempSync,writeFileSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

// Simula apenas a resposta do GitHub. Nenhum teste inicia um deploy.
const dir=mkdtempSync(join(tmpdir(),'check-release-'))
const gh=join(dir,'gh')
writeFileSync(gh,'#!/bin/sh\necho "$TIP"\n')
chmodSync(gh,0o700)
const sha=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim()
const version=JSON.parse(readFileSync('package.json','utf8')).version
const env={PATH:dir+':'+process.env.PATH,TIP:sha,GITHUB_SHA:sha,COMMIT:sha,VERSION:version,
 GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_REF:'refs/heads/main',GITHUB_RUN_ATTEMPT:'1'}
function check(overrides){
 return spawnSync(process.execPath,['scripts/check-release.mjs'],{env:{...env,...overrides}})
}
test('aceita a versão exata da main em autorização manual',()=>assert.equal(check({}).status,0))
for(const [key,value] of [
 ['GITHUB_EVENT_NAME','push'],['GITHUB_EVENT_NAME','pull_request'],
 ['GITHUB_REF','refs/heads/security/test'],['GITHUB_REF','refs/tags/main'],
 ['COMMIT','a'.repeat(40)],['VERSION','0.0.0'],['VERSION','1.4.5; exit 0'],
 ['GITHUB_RUN_ATTEMPT','2'],['TIP','b'.repeat(40)]
])test('recusa '+key+'='+value,()=>assert.equal(check({[key]:value}).status,1))

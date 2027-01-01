import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {strict as assert} from 'node:assert'

const {GITHUB_EVENT_NAME,GITHUB_REF,GITHUB_SHA,GITHUB_REPOSITORY,GITHUB_RUN_ATTEMPT,VERSION,COMMIT}=process.env
assert.equal(GITHUB_EVENT_NAME,'workflow_dispatch')
assert.equal(GITHUB_REF,'refs/heads/main')
assert.equal(GITHUB_RUN_ATTEMPT,'1')
assert.match(COMMIT,/^[0-9a-f]{40}$/)
assert.equal(COMMIT,GITHUB_SHA)
assert.equal(COMMIT,execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim())
assert.match(VERSION,/^\d+\.\d+\.\d+$/)
for(const file of ['package.json','package-lock.json']){
 assert.equal(VERSION,JSON.parse(readFileSync(file,'utf8')).version)
}
const tip=execFileSync('gh',['api','repos/'+GITHUB_REPOSITORY+'/git/ref/heads/main','--jq','.object.sha'],{encoding:'utf8'}).trim()
assert.equal(COMMIT,tip,'A main mudou. Solicite uma nova publicação.')

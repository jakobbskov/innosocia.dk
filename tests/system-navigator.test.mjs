import test from 'node:test';import assert from 'node:assert/strict';import {blank,example,validate,feedback,markdown,actor,option} from '../public/modules/system-navigator/model.mjs';
test('blank, example and JSON roundtrip',()=>{for(const p of [blank(),example()])assert.deepEqual(validate(JSON.parse(JSON.stringify(p))),p);});
test('reject unsupported version, types, choices and excessive size',()=>{for(const p of [{...blank(),schema:2},{...blank(),goal:12},{...blank(),urgency:'bad'},{...blank(),actors:Array.from({length:51},actor)},{...blank(),options:[{...option(),path:'bad'}]}])assert.throws(()=>validate(p));});
test('urgent action and escalation flags',()=>{const p={...example(),urgency:'akut'};const f=feedback(p).join(' ');assert.match(f,/beredskabsprocedurer/);assert.match(f,/proportionalitet/);});
test('missing voice, mandate, alternatives and uncertainty',()=>{const f=feedback(blank()).join(' ');for(const part of ['perspektiv','kompetence','handlemuligheder','Tidskritikalitet','revurdering'])assert.match(f,new RegExp(part,'i'));});
test('markdown includes choices and plan',()=>{const p={...example(),decision:'Testplan'};assert.match(markdown(p),/Testplan/);assert.match(markdown(p),/formel eskalering/);});
test('import only whitelisted fields',()=>{const p=validate({...blank(),unknown:'ignore'});assert.equal('unknown' in p,false);});

import {mkdirSync,copyFileSync} from 'node:fs'
mkdirSync('dist/vendor',{recursive:true})
for(const file of ['build/three.module.min.js','build/three.core.min.js','examples/jsm/objects/Reflector.js','examples/jsm/geometries/RoundedBoxGeometry.js','LICENSE']) copyFileSync('node_modules/three/'+file,'dist/vendor/'+file.split('/').pop())

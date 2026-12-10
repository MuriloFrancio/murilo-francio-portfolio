import test from 'node:test';
import assert from 'node:assert/strict';
import {projectUrl,projectIdFromHash} from '../src/data/routes.js';
import {makeProject, safeImage, validateProjects} from '../src/data/schema.js';

test('gera endereços individuais sem navegar para URLs arbitrárias',()=>{
  assert.equal(projectUrl('cloud-telescope'),'#/projeto/cloud-telescope');
  assert.equal(projectIdFromHash('#/projeto/cloud-telescope'),'cloud-telescope');
  assert.equal(projectIdFromHash('#/console'),null);
  assert.equal(projectIdFromHash('#/projeto/../../segredo'),null);
});
test('migra a galeria antiga para mídia com campos de legenda',()=>{
  const p=makeProject();p.id='migrar';delete p.media;p.gallery=['https://example.org/capa.png'];
  const [result]=validateProjects([p]);
  assert.equal(result.media.length,1);
  assert.equal(result.media[0].url,'https://example.org/capa.png');
});
test('mantém estudo de caso e recusa imagens com esquemas perigosos',()=>{
  const p=makeProject();p.id='seguro';p.media=[{url:'javascript:alert(1)',caption:'Inseguro'},{url:'/media/teste.png',title:'Capa'}];
  p.caseStudy={challenge:'Objetivo',approach:'Processamento',findings:'Resultado',nextSteps:'Próxima etapa'};
  const [result]=validateProjects([p]);
  assert.equal(result.media.length,1);
  assert.equal(result.media[0].title,'Capa');
  assert.equal(result.caseStudy.findings,'Resultado');
  assert.equal(safeImage('data:text/html;base64,PHNjcmlwdD4='),'');
});

test('remover todas as mídias não restaura a galeria antiga',()=>{
  const p=makeProject();p.id='remover';p.gallery=['https://example.org/antiga.png'];p.media=[];
  const [result]=validateProjects([p]);
  assert.equal(result.media.length,0);
  assert.equal(result.gallery.length,0);
});

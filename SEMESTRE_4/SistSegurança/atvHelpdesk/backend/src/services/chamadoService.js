import { criarChamado, listarTodosChamados, listarChamadosPorSolicitante, buscarChamadoPorId, atualizarChamado, possuiHistorico, excluirChamado } from '../repositories/chamadoRepository.js';
import { buscarPorId as buscarCategoriaPorId } from '../repositories/categoriaRepository.js';
const erro=(m,s=400)=>Object.assign(new Error(m),{status:s});
function validar(d) {
 if(!d || typeof d!=='object' || Array.isArray(d)) throw erro('Dados do chamado inválidos.');
 if(typeof d.assunto!=='string'||d.assunto.trim().length<3||d.assunto.trim().length>150) throw erro('O assunto deve ter entre 3 e 150 caracteres.');
 if(typeof d.descricao!=='string'||d.descricao.trim().length<10||d.descricao.trim().length>2000) throw erro('A descrição deve ter entre 10 e 2000 caracteres.');
 if(!Number.isSafeInteger(Number(d.categoria_id))||Number(d.categoria_id)<=0) throw erro('Categoria inválida.');
 if(!['Baixa','Média','Alta'].includes(d.prioridade)) throw erro('Prioridade inválida.');
}
export async function abrirChamado(d,u){ if(u.perfil!=='Solicitante') throw erro('Somente solicitantes podem abrir chamados.',403); validar(d); if(!await buscarCategoriaPorId(Number(d.categoria_id))) throw erro('Categoria não encontrada.',404); return criarChamado({...d,assunto:d.assunto.trim(),descricao:d.descricao.trim(),categoria_id:Number(d.categoria_id),solicitante_id:u.id}); }
function ordenarPorAbertura(chamados) {
 // Insertion sort executado na aplicação, conforme requisito da atividade.
 const ordenados = [...chamados];
 for (let i = 1; i < ordenados.length; i++) {
   const atual = ordenados[i];
   const instante = new Date(atual.data_abertura).getTime();
   let j = i - 1;
   while (j >= 0 && new Date(ordenados[j].data_abertura).getTime() > instante) {
     ordenados[j + 1] = ordenados[j];
     j--;
   }
   ordenados[j + 1] = atual;
 }
 return ordenados;
}
export async function consultarChamados(u,busca=''){ let lista; if(u.perfil==='Técnico') lista=await listarTodosChamados(busca); else if(u.perfil==='Solicitante') lista=await listarChamadosPorSolicitante(u.id,busca); else throw erro('Perfil não autorizado.',403); return ordenarPorAbertura(lista); }
export async function consultarChamadoPorId(id,u){ const c=await buscarChamadoPorId(id); if(!c) throw erro('Chamado não encontrado.',404); if(u.perfil==='Solicitante'&&Number(c.solicitante_id)!==Number(u.id)) throw erro('Você não tem permissão para consultar este chamado.',403); return c; }
export async function editarChamado(id,d,u){ if(u.perfil!=='Solicitante') throw erro('Somente solicitantes podem editar chamados.',403); validar(d); const c=await buscarChamadoPorId(id); if(!c) throw erro('Chamado não encontrado.',404); if(Number(c.solicitante_id)!==Number(u.id)) throw erro('Você não pode editar este chamado.',403); if(c.status!=='Aberto') throw erro('Somente chamados abertos podem ser editados.',409); if(!await buscarCategoriaPorId(Number(d.categoria_id))) throw erro('Categoria não encontrada.',404); return atualizarChamado(id,{...d,assunto:d.assunto.trim(),descricao:d.descricao.trim(),categoria_id:Number(d.categoria_id)}); }
export async function removerChamado(id,u){ if(u.perfil!=='Solicitante') throw erro('Somente solicitantes podem excluir chamados.',403); const c=await buscarChamadoPorId(id); if(!c) throw erro('Chamado não encontrado.',404); if(Number(c.solicitante_id)!==Number(u.id)) throw erro('Você não pode excluir este chamado.',403); if(c.status!=='Aberto') throw erro('Somente chamados abertos podem ser excluídos.',409); if(await possuiHistorico(id)) throw erro('Não é possível excluir chamado com histórico.',409); await excluirChamado(id); }

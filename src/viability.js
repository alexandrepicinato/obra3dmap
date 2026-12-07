// Estimates use only the user's inputs. No local building rules or market rates are inferred.
export const VIABILITY_FIELDS=[
 ['lotArea','Área do terreno (m²)','areas',1e8],['footprint','Projeção da edificação (m²)','areas',1e8],['builtArea','Área construída total (m²)','areas',1e8],['saleableArea','Área vendável (m²)','areas',1e8],['occupancyLimit','Ocupação máxima permitida (%)','areas',100],['coefficientLimit','Coeficiente de aproveitamento máximo','areas',1000],
 ['landCost','Aquisição do terreno (R$)','costs',1e12],['buildRate','Custo direto de construção (R$/m²)','costs',1e9],['projectsCost','Projetos e licenças (R$)','costs',1e12],['otherCosts','Infraestrutura e outros custos (R$)','costs',1e12],['financeCost','Despesas financeiras estimadas (R$)','costs',1e12],['indirectPct','Indiretos sobre custo direto (%)','costs',1000],['contingencyPct','Reserva sobre direto + indiretos (%)','costs',1000],
 ['salePrice','Preço de venda (R$/m² vendável)','revenue',1e9],['sellingPct','Comercialização sobre receita (%)','revenue',100],['taxPct','Tributos sobre receita (%)','revenue',100],['targetMargin','Margem desejada sobre receita (%)','revenue',99.99],
 ['costStress','Variação do custo de construção (%)','scenarios',100],['priceStress','Variação do preço de venda (%)','scenarios',100]
];
export function cleanViability(input={}){const out={};for(const [key,label,,max] of VIABILITY_FIELDS){const raw=input?.[key];if(raw===undefined||raw===null||raw===''){out[key]=null;continue;}if(typeof raw!=='number'||!Number.isFinite(raw)||raw<0||raw>max)throw Error('Confira o campo: '+label+'.');out[key]=raw;}return out;}
export function calculateViability(input){const v=cleanViability(input),n=k=>v[k]??0,errors=[];
 for(const key of ['builtArea','saleableArea','buildRate','salePrice'])if(!n(key))errors.push('Informe '+VIABILITY_FIELDS.find(f=>f[0]===key)[1].toLowerCase()+'.');
 if(n('sellingPct')+n('taxPct')>=100)errors.push('Comercialização e tributos devem somar menos de 100% da receita.');
 const lot=n('lotArea'),occupancy=lot?n('footprint')/lot*100:null,coefficient=lot?n('builtArea')/lot:null,checks=[];
 const add=(label,actual,limit)=>checks.push({label,actual,limit,ok:actual<=limit+1e-8});
 if(lot&&v.footprint!==null)add('Projeção dentro do terreno (m²)',n('footprint'),lot);
 if(lot&&v.footprint!==null&&v.occupancyLimit!==null)add('Taxa de ocupação (%)',occupancy,v.occupancyLimit);
 if(lot&&v.builtArea!==null&&v.coefficientLimit!==null)add('Coeficiente de aproveitamento',coefficient,v.coefficientLimit);
 if(v.saleableArea!==null&&v.builtArea!==null)add('Área vendável até área construída (m²)',n('saleableArea'),n('builtArea'));
 const result={inputs:v,errors,checks,occupancy,coefficient,ready:errors.length===0};if(errors.length)return result;
 const salesRate=(n('sellingPct')+n('taxPct'))/100;
 function scenario(label,costFactor,priceFactor){const direct=n('builtArea')*n('buildRate')*costFactor,indirect=direct*n('indirectPct')/100,reserve=(direct+indirect)*n('contingencyPct')/100,fixed=n('landCost')+n('projectsCost')+n('otherCosts')+n('financeCost'),investment=direct+indirect+reserve+fixed,revenue=n('saleableArea')*n('salePrice')*priceFactor,salesCosts=revenue*salesRate,totalCost=investment+salesCosts,profit=revenue-totalCost;return {label,direct,indirect,reserve,fixed,investment,revenue,salesCosts,totalCost,profit,margin:revenue>0?profit/revenue*100:null,roi:totalCost>0?profit/totalCost*100:null,breakEvenPrice:investment/(n('saleableArea')*(1-salesRate))};}
 const base=scenario('Base',1,1),stressCost=n('costStress')/100,stressPrice=n('priceStress')/100,available=1-salesRate-n('targetMargin')/100;
 return {...result,...base,targetPrice:available>0?base.investment/(n('saleableArea')*available):null,maxLandForTarget:available>0?base.revenue*available-(base.investment-n('landCost')):null,scenarios:[scenario('Conservador',1+stressCost,1-stressPrice),base,scenario('Favorável',1-stressCost,1+stressPrice)]};
}

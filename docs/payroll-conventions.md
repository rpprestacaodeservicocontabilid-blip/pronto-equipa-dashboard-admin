# Convenções de entrada e apresentação na folha salarial

Os campos de salário-base, subsídio mensal, subsídio anual e desconto da simulação usam a validação estrita de montantes de cálculo. Aceitam texto como `1.234,50 Kz`, enviam `1234.50` à API e rejeitam negativos, valores acima de `999999999999.99` e mais de duas casas decimais. Use espaços para separar milhares quando não houver casas decimais, evitando entradas ambíguas como `1.234`. As rotinas de normalização de cadastro têm um contrato distinto.

O mês da simulação é enviado como `AAAA-MM`. O backend deriva o primeiro e o último dia do mês. A folha e o histórico mostram datas em `dd/mm/aaaa`, com a data de negócio e os instantes interpretados no fuso de Luanda. A data ISO sem hora mantém o seu dia de calendário.

O total líquido dos processamentos regulares distingue falta de dados, cálculo pendente, falha e zero calculado. Somas de valores registados usam cêntimos inteiros e admitem resultados negativos. Os dígitos da evidência original continuam visíveis para auditoria.

O truncamento fiscal e o arredondamento das proporções permanecem sob responsabilidade do motor. A política de precisão fiscal requer confirmação externa. O arredondamento seleccionável no ecrã de simulação pertence ao cenário sintético.

## Restrições e rastreabilidade dos cálculos

Esta secção aplica-se ao painel Angular e à API Node.js do PRONTOEQUIPAS. Os caminhos de código abaixo são relativos à raiz de `prontoequipas-angola-backend`. As referências do anexo a Drizzle e a componentes React pertencem a outra implementação.

| ID | Limite do fluxo actual | Ponto de verificação na API |
| --- | --- | --- |
| LIM-001 | O perfil `ao-2026-trunc-rubrics-v7` aceita competências completas de 2026 nos regimes geral e reformado. A abertura de um ano não acrescenta uma tabela fiscal. | `src/modules/payroll-engine/domain/rules/rule-validator.ts` e `ao-2026.ts` na mesma pasta |
| LIM-002 | A contribuição mensal e a parcela variável de IRT usam truncamento ao cêntimo. A confirmação fiscal externa desta política está pendente. As proporções e as faltas têm regras de precisão próprias. | `src/modules/payroll-engine/domain/rules/ao-2026.ts` e `src/modules/payroll-engine/domain/calculators/absence-deduction.calculator.ts` |
| LIM-003 | Admissão após o início do mês, saída antes do fim, trabalhador inactivo ou arquivado e mudanças intramensais de situação ou termos exigem tratamento próprio no fluxo mensal. | `src/modules/payroll/infrastructure/adapters/payroll-integrations.adapter.ts` |
| LIM-004 | Uma rubrica positiva de rescisão é bloqueada na folha mensal. A liquidação bruta e líquida é preparada no módulo de cessação, sem lançar automaticamente pagamentos, recibos ou exportações fiscais. | `src/modules/payroll-engine/domain/rules/ao-2026.ts` e `src/modules/cessation/domain/net-cessation.ts` |
| LIM-005 | O cabeçalho do TXT INSS tem o prefixo fixo `0027`. | `src/modules/payroll/domain/inss-export.ts` |
| LIM-006 | O TXT INSS e o mapa simplificado de IRT exigem o regime geral. | `src/modules/payroll/domain/inss-export.ts` e `src/modules/payroll/domain/irt-export.ts` |
| LIM-007 | A declaração de serviço e o líquido dos fechos usam os valores originais. Recibos e o saldo operacional de pagamentos podem reflectir ajustes avulsos confirmados de empréstimos. Identifique a base usada antes de conciliar os valores. | `src/modules/payroll/infrastructure/adapters/sequelize-employment-declaration.ts`, `src/modules/reports/domain/workspace-analytics.ts` e `src/modules/loans/infrastructure/persistence/repositories/legacy-payroll-adjustments.ts` |
| LIM-008 | O saldo anual imputa férias aprovadas ao ano de início do pedido. As férias que atravessam anos mantêm essa imputação. | `src/modules/leave/infrastructure/persistence/repositories/sequelize-leave.repository.ts` |
| LIM-009 | O plano de empréstimo tem limite de 240 prestações mensais. Uma prestação fixa que não liquide o principal nesse prazo é rejeitada. | `src/modules/loans/domain/services/repayment-plan-generator.service.ts` |
| LIM-010 | O RENT gera mapas de apoio e um pacote de preparação interno. A entrega é declarada manualmente pelo utilizador. | `src/modules/rent/domain/rent.ts` e `src/modules/rent/infrastructure/sequelize-rent.ts` |
| LIM-011 | Os validadores de IBAN, NIF e INSS verificam o formato exigido em cada destino. A titularidade, a existência cadastral e a aceitação do ficheiro dependem da entidade destinatária. | `src/modules/payroll/domain/bai-export.ts`, `irt-export.ts` e `inss-export.ts` na mesma pasta |

Para alterar uma regra, registe o requisito afectado, a fonte, as datas de vigência, a fórmula, a precisão, as entradas e os bloqueios. Identifique as memórias históricas preservadas, as versões compatíveis e os casos a reconciliar. Use a versão e os hashes gravados no resultado para verificar a memória de um fecho. Para consultar um fecho, use a versão efectivamente gravada na memória. Para compreender o esquema actual da API, leia as migrações na ordem em que são aplicadas. Confirme requisitos de recepção com a entidade destinatária antes de adoptar um novo perfil de exportação.

### Fontes por módulo na API

| Área | Ficheiros de referência |
| --- | --- |
| Associação à empresa e ficha do trabalhador | `src/modules/authorization/presentation/middlewares/tenant-context.middleware.ts`, `src/modules/employees/infrastructure/persistence/repositories/sequelize-employee.repository.ts` e `src/modules/employees/infrastructure/persistence/models/employee-professional-history.model.ts` |
| Contratos, férias e documentos | `src/modules/contracts/presentation/routes/contracts.routes.ts`, `src/modules/leave/infrastructure/persistence/repositories/sequelize-leave.repository.ts` e `src/modules/documents/domain/document-validity.ts` |
| Faltas, subsídios e preparação | `src/modules/attendance/domain/absence.ts`, `src/modules/salary-structure/domain/recurring-allowance.ts` e `src/modules/payroll/application/use-cases/payroll-preparation.service.ts` |
| Empréstimos, cálculo e fecho | `src/modules/loans/domain/services/repayment-plan-generator.service.ts`, `src/modules/payroll-engine/domain/services/payroll-calculation.service.ts` e `src/modules/payroll/application/use-cases/payroll-workflow.service.ts` |
| Pagamentos e documentos de fecho | `src/modules/payments/infrastructure/persistence/repositories/recorded-payroll-payments.ts` e `src/modules/payroll/infrastructure/adapters/sequelize-payroll-documents.ts` |
| Disciplina, cessação e RENT | `src/modules/disciplinary/infrastructure/sequelize-disciplinary-cases.ts`, `src/modules/cessation/domain/gross-cessation.ts`, `src/modules/cessation/domain/net-cessation.ts` e `src/modules/rent/infrastructure/sequelize-rent.ts` |
| Relatórios e governação | `src/modules/reports/infrastructure/adapters/sequelize-salary-analytics.ts`, `src/modules/legal-rules/infrastructure/persistence/sequelize-administrative-parameters.ts` e `src/modules/ai-assistant/presentation/routes/company-chat.routes.ts` |

### Exemplos de regressão do backend

| Cenário sintético | Resultado esperado |
| --- | --- |
| Processamento de 150.000,00 Kz e complemento sujeito de 150.000,00 Kz na mesma competência | Primeiro líquido de 145.500,00 Kz. IRT do complemento de 47.630,00 Kz e líquido de 97.870,00 Kz. Soma dos líquidos de 243.370,00 Kz. |
| Base de 228.800,00 Kz, semana de 44 horas, falta de 8 horas e 22 dias úteis | Cortes de 9.600,00 Kz na base, 1.000,00 Kz na alimentação e 500,00 Kz no transporte. Bruto e base INSS de 250.700,00 Kz. Base IRT, após o INSS do trabalhador, de 211.679,00 Kz. |
| Cessação objectiva com seis anos de antiguidade indemnizatória, base de 300.000,00 Kz e salário já fechado no mês | Bruto novo de 1.950.000,00 Kz. INSS adicional do trabalhador de 54.000,00 Kz, IRT adicional de 397.630,00 Kz e líquido de 1.498.370,00 Kz. INSS adicional da empresa de 144.000,00 Kz. |

Os testes encontram-se em `src/tests/unit/payroll-engine-core.test.ts` e `src/tests/unit/net-cessation.test.ts`. O caso do complemento usa uma rubrica sujeita com evidência e mantém o salário-base no processamento original. O cenário de cessação assume 12 meses efectivos no ano, gratificações de férias e Natal de 50% ainda não pagas e ausência de outros créditos ou descontos.

# Acesso e administração da empresa

Em `/company-access`, o utilizador escolhe entre as empresas devolvidas pela sua conta. O backend grava a preferência individual através de `PUT /api/v1/companies/active`. O contexto da empresa é validado em `GET /api/v1/company/context` antes de carregar os dados da área de trabalho. O cabeçalho apresenta a empresa, o perfil e a indicação de demonstração quando aplicável.

Os convites pessoais usam `/api/v1/companies/invitations`. A gestão de convites e membros usa `/api/v1/company/invitations` e `/api/v1/company/membros`, com `X-Company-Id`. O backend aplica as permissões, verifica o e-mail do destinatário e protege o último administrador activo. A recusa, a revogação e a expiração impedem a aceitação posterior.

A identificação da empresa usa `PATCH /api/v1/company`. Os dados bancários são carregados e guardados separadamente em `/api/v1/company/bank-details` e exigem `company.update`. A gravação do perfil não certifica a aptidão fiscal nem valida os requisitos de uma exportação.

As permissões de gestão de regras legais globais pertencem à plataforma. Os parâmetros administrativos de cada empresa têm endpoints e autorizações próprios. Em produção, a entrega do e-mail de recuperação de palavra-passe exige a configuração do prestador de e-mail do backend.

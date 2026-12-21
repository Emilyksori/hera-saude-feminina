# Limpeza de contas

Use somente na janela de manutenção autorizada. Suspenda a entrada de usuárias e as escritas durante o inventário, o backup, a restauração de validação e a remoção. Os acessos antigos serão invalidados junto com a remoção das contas. O procedimento alcança todas as funções de conta, inclusive gestão.

1. Execute `node scripts/account-cleanup.mjs --dry-run` com `HERA_CLEANUP_DATABASE_URL` apontada para o ambiente autorizado. O relatório identifica o banco e agrega contas por função e registros por tabela.
2. Gere um dump em formato custom com `pg_dump --format=custom`, guarde o arquivo com acesso restrito e calcule o SHA-256. Separe um banco PostgreSQL descartável, vazio, cujo nome termine em `_restore_test`.
3. Em ambiente restrito, configure também `HERA_CLEANUP_BACKUP`, `HERA_CLEANUP_BACKUP_SHA256`, `HERA_CLEANUP_RESTORE_URL` e `HERA_CLEANUP_CONFIRM=EXCLUIR-CONTAS:<nome-do-banco>`. Use um arquivo de ambiente protegido ou o mecanismo de segredos do servidor. Mantenha o `pg_restore` disponível na mesma sessão.
4. Execute `node scripts/account-cleanup.mjs --apply`. A rotina restaura o dump no banco descartável e compara o inventário e as identidades de conta antes de iniciar a transação. Mudanças no inventário, dependências remanescentes ou falha de restauração interrompem a operação.
5. Confira as contagens finais. Valide o acesso público à HERA e à demonstração. Provisione novamente os acessos administrativos aprovados antes de encerrar a manutenção.

As tabelas, as migrations e o catálogo público permanecem disponíveis. O relatório contém contagens e o nome do banco. O arquivo restaurado contém dados privados e precisa receber a mesma proteção do backup.

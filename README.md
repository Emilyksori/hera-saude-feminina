# HERA Além do Ciclo

Versão da demonstração aprovada para o Hackathon Tech Girls. O conteúdo de public/ vem da versão 4 do site, commit 63093691bd9632aa0494d1984105cf7a225b90aa. A estrutura de servidor, os testes e os arquivos de publicação são novos.

## Comece pelo computador

1. Extraia o ZIP. Abra a pasta HERA no VS Code com o Codex. A pasta certa contém package.json, public e AGENTS.md.
2. Use Node.js 22 ou posterior, de preferência 24 LTS. Confira com `node -v`. Não precisa rodar npm install.
3. No terminal integrado, rode `npm test` e depois `npm run dev`. Acesse http://127.0.0.1:3000 e mantenha esse terminal aberto. No PowerShell com restrição de scripts, use npm.cmd em lugar de npm.
4. Em outro terminal na mesma pasta, rode `npm run verificar`. Para encerrar o servidor, use Ctrl+C.

## Primeiro pedido ao Codex

> Leia AGENTS.md, README.md e deploy/VPS.md. Execute os testes e abra a HERA em localhost. Preserve a interface aprovada. Verifique o fluxo de consulta, OCR e passaporte com os exemplos. Confira o layout em 360 e 390 px. Corrija falhas reproduzíveis e relate o que testou. Antes de publicar na HostGator, identifique o tipo de painel e os serviços em uso. Não altere a VPS nesta etapa.

## Demonstração

- Início, Registrar sintomas. Use apenas exemplos fictícios e revise HERA Care.
- Exames, Escanear documento, Ler encaminhamento de exemplo. Confira Ginecologia e 10/12/2026. Corrija a leitura antes de salvar se necessário.
- Início, Preparar consulta. Marque e desmarque o documento e confira a seleção no PDF.
- SUS, jornada e lembretes. Gestão, Ver Sorocaba. Confira se os dados aparecem como fictícios. Teste também Bloom, ciclo, temas e acompanhante.
- Restaure a demonstração e repita no celular antes de entregar à banca.

## Escopo

A data de referência é fixa. O protótipo usa a sessão do navegador. Não há autenticação, banco persistente, integração oficial com SUS ou dispositivos, transferência de dinheiro ou validação clínica. O OCR trabalha localmente com um modelo em inglês que pode errar acentos. Não envie documentos ou dados reais. O site público anterior é apenas a referência visual.

Para o deploy veja [deploy/VPS.md](deploy/VPS.md). Depois de verificar a URL da VPS, substitua o link e o QR code antigos nos slides e na inscrição.

# Portal JINCLAP 2026

Site dos Jogos Interclasses — Next.js 15 + TypeScript + Tailwind + Supabase.

## Rodar localmente
```bash
npm install
npm run dev      # http://localhost:3000
```

## Variáveis de ambiente (opcional — já têm fallback no código)
Crie um arquivo `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=https://qywbudnhcokomiewmipw.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_ssIKdJ6cKcUhRSmuwy7l2A_YJj2SSt-
```

## Deploy
Já está na Vercel: https://jinclap-2026.vercel.app
Para publicar mudanças: suba o projeto num repositório Git e conecte na Vercel,
ou use `vercel --prod` com a CLI da Vercel.

## Painel administrativo
Rota: /painel-adm-jinclap-secret
Login: admin@jinclap.com.br  (troque a senha após o primeiro acesso)

## Estrutura
- src/app            → páginas (públicas + painel-adm-jinclap-secret)
- src/components     → componentes (navbar, cards, chaveamento, tabelas)
- src/lib            → Supabase, tipos, cálculo de classificação e placares

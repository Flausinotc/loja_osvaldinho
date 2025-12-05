# Projeto E-commerce Manus - TODO

## Backend & Banco de Dados
- [x] Criar schema SQL com todas as tabelas (users, products, product_photos, orders, order_items, reviews, tracking)
- [x] Implementar APIs tRPC para usuários (registro, login, autenticação)
- [x] Implementar APIs tRPC para produtos (CRUD, listagem, busca)
- [x] Implementar APIs tRPC para avaliações (enviar, listar, aprovar/rejeitar)
- [x] Implementar APIs tRPC para pedidos (criar, rastrear, atualizar status)
- [x] Implementar API para suporte (retornar link WhatsApp)

## Frontend - Páginas Principais
- [x] Página inicial com listagem de produtos
- [x] Página de detalhes do produto (fotos, preço, descrição, prazo, frete, garantia, avaliações)
- [x] Tela de Login / Registro para usuários (via Manus OAuth)
- [x] Carrinho de compras (com localStorage)
- [x] Checkout e confirmação de pedido
- [x] Tela de rastreamento de pedido
- [x] Tela do usuário com histórico de pedidos
- [x] Formulário para avaliar produtos comprados
- [x] Página de suporte com link WhatsApp

## Frontend - Painel Administrativo
- [x] Painel admin para cadastro de produtos
- [x] Edição e exclusão de produtos
- [x] Aprovação/rejeição de comentários e avaliações

## Frontend - Funcionalidades Gerais
- [x] Login persistido via token (Manus OAuth)
- [x] Design responsivo (mobile-first) com Tailwind CSS
- [x] Integração com backend tRPC
- [x] Tratamento de erros e validações
- [x] Contexto de carrinho com localStorage
- [x] Navegação entre todas as páginas

## Testes
- [x] Testes unitários para APIs (12 testes passando)
- [x] Testes de autorização (admin vs user)
- [x] Testes de autenticação

## Notas Técnicas
- Stack: React 19 + Tailwind 4 + Express + tRPC 11 + Drizzle ORM + MySQL
- Autenticação: Manus OAuth integrado
- Banco de dados: MySQL com Drizzle ORM
- Testes: Vitest com 12 testes passando
- Responsividade: Mobile-first com Tailwind CSS

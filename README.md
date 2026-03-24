# Superious

**One SDK. Every AI agent can buy from your store.**

AI agents will spend $1 trillion by 2030. Three competing protocols just launched — OpenAI's ACP, Google's UCP, and Google's AP2. Superious is the unified middleware that lets any merchant accept purchases from any AI agent, on any protocol.

Think Stripe, but for agent commerce.

## The Problem

A merchant who wants AI agents to buy from them needs three separate integrations:

| Protocol | Who uses it | Payment | Discovery |
|----------|------------|---------|-----------|
| **ACP** (OpenAI + Stripe) | ChatGPT | Stripe SPT tokens | Centralized catalog |
| **UCP** (Google + Shopify) | Gemini, custom agents | Flexible (Shop Pay, Google Pay, Stripe) | `.well-known/ucp` |
| **AP2** (Google) | A2A-compatible agents | Cryptographic mandates | A2A Agent Cards |

That's three integrations, three product feeds, three checkout flows, three payment systems.

## The Solution

```bash
npm install superious
```

```typescript
import { Superious } from 'superious';

const sp = new Superious({ apiKey: 'sp_live_xxx' });

await sp.connect({
  platform: 'shopify',
  storeUrl: 'https://my-store.myshopify.com',
});

// That's it. ChatGPT, Gemini, and every AI agent can now buy from your store.
```

Superious handles:
- Submitting products to OpenAI's catalog (ACP)
- Generating `.well-known/ucp` profiles (UCP)
- Translating between checkout state machines
- Bridging payment tokens (SPT <-> mandates)
- Transaction monitoring across all protocols

## Quick Start

```bash
git clone https://github.com/Watcher1223/Superious.git
cd Superious
npm install
npm run dev
```

## Architecture

```
AI Agents (ChatGPT, Gemini, Custom)
         |
    ACP  |  UCP  |  AP2
         v       v
+-------------------------+
|      Superious          |
|  Protocol Router        |
|  Unified Catalog        |
|  Payment Bridge         |
|  Transaction Monitor    |
+---------+---------------+
          |
    +-----+-----+
    v           v
 Shopify    Custom API
```

## Packages

| Package | Description |
|---------|-------------|
| `@superious/sdk` | Merchant SDK -- `npm install superious` |
| `@superious/server` | Middleware server -- protocol translation + checkout management |
| `@superious/dashboard` | Transaction monitoring UI (coming soon) |

## Supported Protocols

- [x] **ACP** -- OpenAI Agentic Commerce Protocol (checkout + payment via Stripe SPT)
- [x] **UCP** -- Google Universal Commerce Protocol (discovery + checkout + flexible payment)
- [ ] **AP2** -- Google Agent Payments Protocol (cryptographic mandates -- v0.1, coming soon)

## Revenue Model

0.5% per transaction processed through Superious.

## Status

Early development. Star the repo and watch for updates.

## License

MIT

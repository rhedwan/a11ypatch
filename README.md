# A11yPatch Web Showcase

Public writeup and live Gemma 4 26B-A4B demo for the White Circle Halo Competition (`ft-gemma`).

- Live site: `https://a11ypatch.lovable.app`
- Model checkpoint: `https://huggingface.co/rhedwan/gemma4-26b-a4b-a11y-repair-grpo`
- Public dataset: `https://huggingface.co/datasets/rhedwan/halo-a11y-repair-dataset`
- Modal H200 API: `https://adesolaridwan2003--a11ypatch-gemma4-demo-demoapi-web.us-east.modal.run`

## Local development

```bash
bun install
bun run dev
```

## Checks

```bash
bun run lint
bunx tsc --noEmit
bun run test
bun run build
```

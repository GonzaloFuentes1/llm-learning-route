# LatamGPT Engineering Hub

Ruta de aprendizaje de LLMs, de fundamentos a SOTA 2026, y guías prácticas con código. Foco en español y portugués. Nació en [LatamGPT](https://huggingface.co/latam-gpt) ([CENIA](https://cenia.cl)).

**Sitio:** https://gonzalofuentes1.github.io/llm-learning-route/

> **English.** A learning route for LLM engineering, from fundamentals to 2026 state of the art: a 7-stage recommended path, a full roadmap of 300+ topics linked to 900+ arXiv papers, a model reference by lab and by regional project, and 44 hands-on guides with code. Written in Spanish, with a focus on Spanish and Portuguese.

## Qué hay

| Parte | Qué es |
|---|---|
| [Ruta recomendada](latamgpt-roadmap.html#ruta) | El pipeline de un LLM en 7 etapas, con una guía para practicar cada una |
| [Roadmap completo](latamgpt-roadmap.html#completo) | Temas por área, cada uno con su idea principal y sus papers; búsqueda y filtros por nivel |
| [Referentes](latamgpt-roadmap.html#referentes) | Modelos por laboratorio y proyectos regionales como LatamGPT |
| [Guías prácticas](index.html#guias) | 44 guías con código copiable y referencias verificadas |

### Guías por área

| Área | Guías |
|---|---|
| Infraestructura | [Cluster HPC](guias/cluster.html), [MLOps: W&B + SLURM](guias/mlops.html) |
| Datos | [Tokenización en cloud](guias/tokenizacion-cloud.html), [Filtrado de calidad](guias/filtrado.html), [FineWeb-Edu](guias/fineweb-edu.html), [JQL multilingüe](guias/jql-filtrado-multilingue.html), [Mid-training](guias/mid-training.html), [Anonimización PII](guias/anonimizacion.html), [Sequence packing](guias/packing.html), [Tokenizadores](guias/tokenizer-training.html), [Pipeline sintético](guias/synthetic-pipeline.html) |
| Arquitectura y pretraining | [LLM desde cero](guias/llm-desde-cero.html), [MoE desde cero](guias/moe-desde-cero.html), [Scaling laws](guias/scaling-laws.html), [Código de entrenamiento](guias/entrenamiento.html), [FSDP2 y torchtitan](guias/fsdp2-torchtitan.html), [Continual pretraining](guias/continual-pretraining.html), [Debugging](guias/debugging.html) |
| Post-training | [LoRA/QLoRA](guias/lora-finetuning.html), [Datasets SFT](guias/sft-dataset.html), [DPO](guias/dpo-alignment.html), [Reward models](guias/reward-models.html), [GRPO](guias/grpo-rl.html), [Destilación de razonamiento](guias/destilacion-razonamiento.html), [On-policy distillation](guias/on-policy-distillation.html), [RL agéntico](guias/rl-agentico.html), [Model merging](guias/model-merging.html) |
| Seguridad | [Clasificadores con HarmBench](guias/clasificador-toxicidad-harmbench.html), [Red teaming](guias/red-teaming-evaluacion-seguridad.html), [Guardrails con vLLM](guias/guardrails-produccion-vllm.html), [Toxicidad en pretraining](guias/filtrado-toxicidad-pretraining.html) |
| Evaluación | [Evaluación es/pt](guias/evaluacion-latam.html), [Evaluación estadística](guias/evaluacion-estadistica.html), [lighteval](guias/lighteval-multilingue.html), [LLM-as-a-judge](guias/llm-judge-calibrado.html) |
| Inferencia | [vLLM](guias/inferencia.html), [Serving en producción](guias/serving-produccion.html), [Cuantización](guias/quantization.html), [Speculative decoding](guias/speculative-decoding.html) |
| Aplicaciones | [RAG en español](guias/rag-espanol.html), [Agentes con MCP](guias/agentes-mcp.html), [Encoders es/pt](guias/bert.html) |
| Interpretabilidad | [Interpretabilidad práctica](guias/interpretabilidad-practica.html), [Idioma latente es/pt](guias/idioma-latente-es-pt.html) |

## Cómo contribuir

HTML estático, sin build. Rama nueva, commits en [Conventional Commits](https://www.conventionalcommits.org/es/) y PR.

- **Estilo:** guía de marca LatamGPT 2.0. Colores, tipografías (Sora y Public Sans), logo y componentes comunes están en [`assets/brand.css`](assets/brand.css). Texto breve: una idea por tarjeta.
- **Guía nueva:** copia una guía existente (incluye `assets/brand.css`, el encabezado y el pie comunes y una sección final de **Referencias**) y agrégala en `index.html` con su `data-level` (`basic`, `core` o `advanced`) y una descripción de una línea.
- **Tema nuevo:** agrega un item al array `SECTIONS` de `latamgpt-roadmap.html` con `level`, `title`, `sum` (la idea principal, máximo 120 caracteres), `desc`, `tags`, `papers` y `res`. Los contadores se calculan solos.
- **Referentes:** el array `LABS` agrupa modelos por laboratorio y por proyecto regional, con el mismo formato de tarjeta.
- **Ruta recomendada:** el array `ROUTE` referencia tarjetas por su `title` exacto. Si renombras una, actualiza su `ref`.

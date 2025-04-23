## Learning [LangChain](https://js.langchain.com/docs/integrations/platforms/google)

Example to run :

```bash
node Models/ChatModels/Gemini/index.js
```

`Temperature` is a parameter that controls the randomness of a language model's output.
It affects how creative or deterministic the model's responses are.

- Lower values(`0.0 - 0.3`) -> More deterministic & predictable.

- Higher values(`0.7 - 1.5`) -> More creative & unpredictable.

| Use Case                                       | Recommended Temperature |
| ---------------------------------------------- | ----------------------- |
| Factual answer (math, code, fact)              | `0.0 - 0.3`             |
| Balanced response (general QA, explanation)    | `0.5 - 0.7`             |
| Creative writing (poetry, song, story)         | `0.9 - 1.2`             |
| Maximum randomness (wild ideas, brainstorming) | `1.5+`                  |

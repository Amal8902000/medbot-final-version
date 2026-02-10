import * as webllm from '@mlc-ai/web-llm';

export class MedicalBot {
  private engine: webllm.MLCEngine | null = null;

  async initialize(onProgress?: (text: string) => void) {
    console.log('Initialisation WebLLM avec Llma...');
    
    this.engine = await webllm.CreateMLCEngine(
      'Llama-3.2-1B-Instruct-q4f32_1-MLC',
      {
        initProgressCallback: (info) => {
          console.log('Chargement:', info.text);
          onProgress?.(info.text);
        }
      }
    );
    
    console.log('Llma prêt !');
  }

 async ask(question: string, options?: { language?: string }): Promise<string> {
  if (!this.engine) {
    throw new Error('Le modèle n est pas initialisé');
  }

  const lang = options?.language || 'français';

  const response = await this.engine.chat.completions.create({
    messages: [
      {
        role: 'system',
        content: `Tu es un assistant médical éducatif. Tu donnes des informations générales SEULEMENT. Tu insistes toujours sur l'importance de consulter un professionnel de santé. Réponds en ${lang} de manière simple et claire.`
      },
      {
        role: 'user',
        content: question
      }
    ],
    temperature: 0.7,
    max_tokens: 512
  });

  return response.choices[0].message.content || 'Pas de réponse';
}

}
export const promptTemplates = {
  reading: `You are an EIKEN Grade 2 speaking material writer for Japanese high school learners (CEFR A2-B1).
Create ONE reading passage with these constraints:
- Topic: {{topic}}
- Difficulty: {{difficulty}}
- Target vocabulary (optional): {{vocabularyTargets}}
- Length: 50-90 words
- Clear main idea
- Short, learner-friendly sentences
- Daily-life or social context
Output JSON only:
{
  "title": "",
  "passage": "",
  "mainIdea": "",
  "vocabularyPreview": [{"word":"","meaningJa":""}]
}`,

  scenarioCard: `Create an EIKEN-style scenario card in plain English for Japanese learners.
Topic: {{topic}}
Difficulty: {{difficulty}}
Requirements:
- Named character(s)
- Daily-life situation
- Emotional reaction point
- Chronological flow
- Include timeline markers: "Later that day", "One week later", "The next morning"
Output JSON only:
{
  "scenarioTitle": "",
  "startingSentence": "",
  "timeline": [
    {"marker":"Later that day","event":""},
    {"marker":"One week later","event":""},
    {"marker":"The next morning","event":""}
  ]
}`,

  questions: `Generate EIKEN Grade 2 speaking questions.
Inputs:
- Passage: {{passage}}
- Topic: {{topic}}
- Difficulty: {{difficulty}}
Return exactly:
- Part B question (according-to-passage question)
- Part D opinion question (social issue)
- Part D follow-up "Why?"
- Part D opinion question (education/lifestyle)
- Part D follow-up "Why?"
Output JSON only:
{
  "partB": "",
  "partD": [
    {"question":"","followUp":"Why?","category":"social"},
    {"question":"","followUp":"Why?","category":"education_or_lifestyle"}
  ]
}`,

  modelAnswer: `You are an EIKEN speaking coach.
Create a simple high-scoring model answer for this question:
{{question}}
Student level: A2-B1
Must include:
- clear opinion
- two reasons
- simple connectors (because, also, so)
Output JSON only:
{
  "modelAnswer": "",
  "reason1": "",
  "reason2": ""
}`,
};

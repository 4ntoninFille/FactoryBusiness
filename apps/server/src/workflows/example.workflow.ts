import { DBOS } from '@dbos-inc/dbos-sdk';

/**
 * Workflow d'exemple : chaque étape est enregistrée dans PostgreSQL par DBOS.
 * Si le serveur redémarre au milieu, le workflow reprend à la dernière étape terminée.
 * Toujours porter le workspaceId dans les entrées (traçabilité, isolation SaaS).
 */
export interface ExampleInput {
  workspaceId: string;
  businessId: string;
}

async function exampleWorkflowFn(input: ExampleInput): Promise<string> {
  const prepared = await DBOS.runStep(async () => `prepared:${input.businessId}`, {
    name: 'prepare',
  });
  await DBOS.runStep(async () => DBOS.logger.info(`workspace ${input.workspaceId}: ${prepared}`), {
    name: 'log',
  });
  return prepared;
}

// L'enregistrement doit avoir lieu avant DBOS.launch() : ce module est importé par DbosService.
export const exampleWorkflow = DBOS.registerWorkflow(exampleWorkflowFn, {
  name: 'exampleWorkflow',
});

import { Global, Module } from '@nestjs/common';
import { WorkspaceController } from './workspace.controller.js';
import { WorkspaceGuard } from './workspace.guard.js';

@Global()
@Module({
  controllers: [WorkspaceController],
  providers: [WorkspaceGuard],
  exports: [WorkspaceGuard],
})
export class WorkspaceModule {}

import {
  idParams,
  listQuery,
  updateBusinessStatusBody,
  type BusinessDetail,
  type Expense,
  type IdParams,
  type ListQuery,
  type Order,
  type Page,
  type PortfolioResponse,
  type SiteChange,
  type UpdateBusinessStatusBody,
} from '@factory/contracts';
import { Body, Controller, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { CurrentWorkspace, type WorkspaceContext } from '../workspace/workspace.context.js';
import { WorkspaceGuard } from '../workspace/workspace.guard.js';
import { BusinessesService } from './businesses.service.js';

const params = new ZodValidationPipe(idParams);
const list = new ZodValidationPipe(listQuery);

@Controller()
@UseGuards(WorkspaceGuard)
export class BusinessesController {
  constructor(private readonly businesses: BusinessesService) {}

  @Get('portfolio')
  portfolio(@CurrentWorkspace() ws: WorkspaceContext): Promise<PortfolioResponse> {
    return this.businesses.portfolio(ws);
  }

  @Get('businesses/:id')
  detail(
    @CurrentWorkspace() ws: WorkspaceContext,
    @Param(params) { id }: IdParams,
  ): Promise<BusinessDetail> {
    return this.businesses.detail(ws, id);
  }

  @Patch('businesses/:id/status')
  updateStatus(
    @CurrentWorkspace() ws: WorkspaceContext,
    @Param(params) { id }: IdParams,
    @Body(new ZodValidationPipe(updateBusinessStatusBody)) body: UpdateBusinessStatusBody,
  ): Promise<BusinessDetail> {
    return this.businesses.updateStatus(ws, id, body);
  }

  @Get('businesses/:id/orders')
  orders(
    @CurrentWorkspace() ws: WorkspaceContext,
    @Param(params) { id }: IdParams,
    @Query(list) query: ListQuery,
  ): Promise<Page<Order>> {
    return this.businesses.orders(ws, id, query);
  }

  @Get('businesses/:id/expenses')
  expenses(
    @CurrentWorkspace() ws: WorkspaceContext,
    @Param(params) { id }: IdParams,
    @Query(list) query: ListQuery,
  ): Promise<Page<Expense>> {
    return this.businesses.expenses(ws, id, query);
  }

  @Get('businesses/:id/site-changes')
  siteChanges(
    @CurrentWorkspace() ws: WorkspaceContext,
    @Param(params) { id }: IdParams,
    @Query(list) query: ListQuery,
  ): Promise<Page<SiteChange>> {
    return this.businesses.siteChanges(ws, id, query);
  }
}

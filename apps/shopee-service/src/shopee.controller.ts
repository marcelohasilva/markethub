import { Controller } from '@nestjs/common'
import { MessagePattern, Payload, RpcException } from '@nestjs/microservices'
import {
  GenerateAffiliateLinkRequest,
  GetConversionsRequest,
  SHOPEE_PATTERNS,
} from './shopee.messages'
import { ShopeeService } from './shopee.service'

@Controller()
export class ShopeeController {
  constructor(private readonly shopeeService: ShopeeService) {}

  @MessagePattern(SHOPEE_PATTERNS.GENERATE_AFFILIATE_LINK)
  generateAffiliateLink(
    @Payload() request: GenerateAffiliateLinkRequest,
  ) {
    if (!request?.productUrl || !request?.trackingId) {
      throw new RpcException('Produto e trackingId são obrigatórios.')
    }

    return this.shopeeService.generateAffiliateLink(
      request.productUrl,
      request.trackingId,
    )
  }

  @MessagePattern(SHOPEE_PATTERNS.GET_CONVERSIONS)
  getConversions(@Payload() request: GetConversionsRequest) {
    const startDate = new Date(request?.startDate)
    const endDate = new Date(request?.endDate)

    if (
      !request?.startDate ||
      !request?.endDate ||
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime()) ||
      startDate > endDate
    ) {
      throw new RpcException('Período de conversões inválido.')
    }

    return this.shopeeService.getConversions(startDate, endDate)
  }
}

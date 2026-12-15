import { Injectable, Logger } from '@nestjs/common'
import { RpcException } from '@nestjs/microservices'
import axios, { AxiosResponse } from 'axios'
import { createHash } from 'crypto'

export interface ShopeeConversionItem {
  itemPrice?: string | number
  qty?: number
  itemTotalCommission?: string | number
}

export interface ShopeeConversionOrder {
  orderId: string | number
  orderStatus: string
  items?: ShopeeConversionItem[]
}

export interface ShopeeConversion {
  conversionId: string
  totalCommission?: string | number
  utmContent?: string
  orders?: ShopeeConversionOrder[]
}

interface ConversionReportResponse {
  data?: {
    conversionReport?: {
      nodes?: ShopeeConversion[]
      pageInfo?: {
        hasNextPage?: boolean
        scrollId?: string
      }
    }
  }
  errors?: Array<{ message: string }>
}

interface ShopeeConfiguration {
  appId: string
  secret: string
  endpoint: string
}

@Injectable()
export class ShopeeService {
  private readonly logger = new Logger(ShopeeService.name)

  async generateAffiliateLink(productUrl: string, trackingId: string) {
    const query = `
      mutation GenerateShortLink(
        $originUrl: String!
        $subIds: [String!]
      ) {
        generateShortLink(
          input: {
            originUrl: $originUrl
            subIds: $subIds
          }
        ) {
          shortLink
        }
      }
    `
    const body = JSON.stringify({
      query,
      variables: {
        originUrl: productUrl,
        subIds: [trackingId],
      },
    })

    const response = await this.post<{
      data?: {
        generateShortLink?: {
          shortLink?: string
        }
      }
      errors?: Array<{ message: string }>
    }>(body)

    if (response.data.errors?.length) {
      this.logger.error(
        `A Shopee retornou erro ao gerar link: ${response.data.errors[0].message}`,
      )
      throw new RpcException('A Shopee retornou um erro ao gerar o link afiliado.')
    }

    const affiliateUrl = response.data.data?.generateShortLink?.shortLink
    if (!affiliateUrl) {
      throw new RpcException(
        'A Shopee não retornou um link afiliado válido.',
      )
    }

    return { affiliateUrl, trackingId }
  }

  async getConversions(startDate: Date, endDate: Date) {
    const start = Math.floor(startDate.getTime() / 1000)
    const end = Math.floor(endDate.getTime() / 1000)
    const nodes: ShopeeConversion[] = []
    let scrollId: string | undefined
    let hasNextPage = true

    while (hasNextPage) {
      const scrollArgument = scrollId
        ? `, scrollId: ${JSON.stringify(scrollId)}`
        : ''
      const query = `
        {
          conversionReport(
            purchaseTimeStart: ${start},
            purchaseTimeEnd: ${end},
            limit: 50${scrollArgument}
          ) {
            nodes {
              purchaseTime
              clickTime
              conversionId
              totalCommission
              utmContent
              orders {
                orderId
                orderStatus
                items {
                  itemId
                  itemName
                  itemPrice
                  qty
                  itemTotalCommission
                }
              }
            }
            pageInfo {
              limit
              hasNextPage
              scrollId
            }
          }
        }
      `
      const response = await this.post<ConversionReportResponse>(
        JSON.stringify({ query }),
      )

      if (response.data.errors?.length) {
        this.logger.error(
          `A Shopee retornou erro no relatório: ${response.data.errors[0].message}`,
        )
        throw new RpcException(
          'A Shopee retornou um erro ao consultar conversões.',
        )
      }

      const report = response.data.data?.conversionReport
      if (!report) {
        throw new RpcException(
          'A Shopee retornou um relatório de conversões inválido.',
        )
      }

      nodes.push(...(report.nodes ?? []))
      hasNextPage = report.pageInfo?.hasNextPage ?? false
      const nextScrollId = report.pageInfo?.scrollId

      if (hasNextPage && (!nextScrollId || nextScrollId === scrollId)) {
        throw new RpcException(
          'A Shopee não retornou um cursor válido para a próxima página.',
        )
      }

      scrollId = nextScrollId
    }

    return {
      nodes,
      pageInfo: {
        hasNextPage: false,
        scrollId,
      },
    }
  }

  private async post<T>(body: string): Promise<AxiosResponse<T>> {
    const config = this.getConfiguration()
    const timestamp = Math.floor(Date.now() / 1000)
    const signature = createHash('sha256')
      .update(config.appId + String(timestamp) + body + config.secret)
      .digest('hex')
    const authorization =
      `SHA256 Credential=${config.appId}, ` +
      `Timestamp=${timestamp}, ` +
      `Signature=${signature}`

    try {
      return await axios.post<T>(config.endpoint, body, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: authorization,
        },
      })
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error)
      this.logger.error(`Falha ao comunicar com a API da Shopee: ${detail}`)
      throw new RpcException('Falha ao comunicar com a API da Shopee.')
    }
  }

  private getConfiguration(): ShopeeConfiguration {
    const appId = process.env.SHOPEE_APP_ID
    const secret = process.env.SHOPEE_SECRET
    const apiUrl =
      process.env.SHOPEE_API_URL ?? process.env.SHOPEE_BASE_URL

    if (!appId || !secret || !apiUrl) {
      throw new RpcException('Credenciais da Shopee não configuradas.')
    }

    return {
      appId,
      secret,
      endpoint: normalizeShopeeApiUrl(apiUrl),
    }
  }
}

export function normalizeShopeeApiUrl(apiUrl: string) {
  const endpoint = new URL(apiUrl)
  if (endpoint.pathname === '/') {
    endpoint.pathname = '/graphql'
  }
  return endpoint.toString()
}

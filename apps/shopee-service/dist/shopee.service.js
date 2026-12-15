"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var ShopeeService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShopeeService = void 0;
exports.normalizeShopeeApiUrl = normalizeShopeeApiUrl;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const axios_1 = __importDefault(require("axios"));
const crypto_1 = require("crypto");
let ShopeeService = ShopeeService_1 = class ShopeeService {
    constructor() {
        this.logger = new common_1.Logger(ShopeeService_1.name);
    }
    async generateAffiliateLink(productUrl, trackingId) {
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
    `;
        const body = JSON.stringify({
            query,
            variables: {
                originUrl: productUrl,
                subIds: [trackingId],
            },
        });
        const response = await this.post(body);
        if (response.data.errors?.length) {
            this.logger.error(`A Shopee retornou erro ao gerar link: ${response.data.errors[0].message}`);
            throw new microservices_1.RpcException('A Shopee retornou um erro ao gerar o link afiliado.');
        }
        const affiliateUrl = response.data.data?.generateShortLink?.shortLink;
        if (!affiliateUrl) {
            throw new microservices_1.RpcException('A Shopee não retornou um link afiliado válido.');
        }
        return { affiliateUrl, trackingId };
    }
    async getConversions(startDate, endDate) {
        const start = Math.floor(startDate.getTime() / 1000);
        const end = Math.floor(endDate.getTime() / 1000);
        const nodes = [];
        let scrollId;
        let hasNextPage = true;
        while (hasNextPage) {
            const scrollArgument = scrollId
                ? `, scrollId: ${JSON.stringify(scrollId)}`
                : '';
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
      `;
            const response = await this.post(JSON.stringify({ query }));
            if (response.data.errors?.length) {
                this.logger.error(`A Shopee retornou erro no relatório: ${response.data.errors[0].message}`);
                throw new microservices_1.RpcException('A Shopee retornou um erro ao consultar conversões.');
            }
            const report = response.data.data?.conversionReport;
            if (!report) {
                throw new microservices_1.RpcException('A Shopee retornou um relatório de conversões inválido.');
            }
            nodes.push(...(report.nodes ?? []));
            hasNextPage = report.pageInfo?.hasNextPage ?? false;
            const nextScrollId = report.pageInfo?.scrollId;
            if (hasNextPage && (!nextScrollId || nextScrollId === scrollId)) {
                throw new microservices_1.RpcException('A Shopee não retornou um cursor válido para a próxima página.');
            }
            scrollId = nextScrollId;
        }
        return {
            nodes,
            pageInfo: {
                hasNextPage: false,
                scrollId,
            },
        };
    }
    async post(body) {
        const config = this.getConfiguration();
        const timestamp = Math.floor(Date.now() / 1000);
        const signature = (0, crypto_1.createHash)('sha256')
            .update(config.appId + String(timestamp) + body + config.secret)
            .digest('hex');
        const authorization = `SHA256 Credential=${config.appId}, ` +
            `Timestamp=${timestamp}, ` +
            `Signature=${signature}`;
        try {
            return await axios_1.default.post(config.endpoint, body, {
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: authorization,
                },
            });
        }
        catch (error) {
            const detail = error instanceof Error ? error.message : String(error);
            this.logger.error(`Falha ao comunicar com a API da Shopee: ${detail}`);
            throw new microservices_1.RpcException('Falha ao comunicar com a API da Shopee.');
        }
    }
    getConfiguration() {
        const appId = process.env.SHOPEE_APP_ID;
        const secret = process.env.SHOPEE_SECRET;
        const apiUrl = process.env.SHOPEE_API_URL ?? process.env.SHOPEE_BASE_URL;
        if (!appId || !secret || !apiUrl) {
            throw new microservices_1.RpcException('Credenciais da Shopee não configuradas.');
        }
        return {
            appId,
            secret,
            endpoint: normalizeShopeeApiUrl(apiUrl),
        };
    }
};
exports.ShopeeService = ShopeeService;
exports.ShopeeService = ShopeeService = ShopeeService_1 = __decorate([
    (0, common_1.Injectable)()
], ShopeeService);
function normalizeShopeeApiUrl(apiUrl) {
    const endpoint = new URL(apiUrl);
    if (endpoint.pathname === '/') {
        endpoint.pathname = '/graphql';
    }
    return endpoint.toString();
}

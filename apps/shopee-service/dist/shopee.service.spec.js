"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const axios_1 = __importDefault(require("axios"));
const shopee_service_1 = require("./shopee.service");
describe('ShopeeService', () => {
    const originalEnvironment = {
        appId: process.env.SHOPEE_APP_ID,
        secret: process.env.SHOPEE_SECRET,
        apiUrl: process.env.SHOPEE_API_URL,
    };
    beforeEach(() => {
        process.env.SHOPEE_APP_ID = 'test-app';
        process.env.SHOPEE_SECRET = 'test-secret';
        process.env.SHOPEE_API_URL =
            'https://open-api.affiliate.shopee.com.br/graphql';
    });
    afterEach(() => {
        jest.restoreAllMocks();
    });
    afterAll(() => {
        restoreEnvironment('SHOPEE_APP_ID', originalEnvironment.appId);
        restoreEnvironment('SHOPEE_SECRET', originalEnvironment.secret);
        restoreEnvironment('SHOPEE_API_URL', originalEnvironment.apiUrl);
    });
    function restoreEnvironment(name, value) {
        if (value === undefined) {
            delete process.env[name];
        }
        else {
            process.env[name] = value;
        }
    }
    it('uses the GraphQL endpoint for a Shopee host root', () => {
        expect((0, shopee_service_1.normalizeShopeeApiUrl)('https://open-api.affiliate.shopee.com.br/')).toBe('https://open-api.affiliate.shopee.com.br/graphql');
    });
    it('generates an affiliate link without making a real request', async () => {
        const post = jest.spyOn(axios_1.default, 'post').mockResolvedValue({
            data: {
                data: {
                    generateShortLink: {
                        shortLink: 'https://example.test/affiliate',
                    },
                },
            },
        });
        const service = new shopee_service_1.ShopeeService();
        await expect(service.generateAffiliateLink('https://shopee.com.br/product', 'mh123')).resolves.toEqual({
            affiliateUrl: 'https://example.test/affiliate',
            trackingId: 'mh123',
        });
        expect(post).toHaveBeenCalledWith('https://open-api.affiliate.shopee.com.br/graphql', expect.any(String), expect.objectContaining({
            headers: expect.objectContaining({
                Authorization: expect.stringContaining('SHA256 Credential=test-app'),
            }),
        }));
    });
    it('paginates conversion reports using scrollId', async () => {
        jest.spyOn(axios_1.default, 'post')
            .mockResolvedValueOnce({
            data: {
                data: {
                    conversionReport: {
                        nodes: [{ conversionId: 'conversion-1' }],
                        pageInfo: { hasNextPage: true, scrollId: 'cursor-1' },
                    },
                },
            },
        })
            .mockResolvedValueOnce({
            data: {
                data: {
                    conversionReport: {
                        nodes: [{ conversionId: 'conversion-2' }],
                        pageInfo: { hasNextPage: false, scrollId: 'cursor-2' },
                    },
                },
            },
        });
        const service = new shopee_service_1.ShopeeService();
        const report = await service.getConversions(new Date('2026-01-01T00:00:00.000Z'), new Date('2026-01-02T00:00:00.000Z'));
        expect(report.nodes).toHaveLength(2);
        expect(report.pageInfo).toEqual({
            hasNextPage: false,
            scrollId: 'cursor-2',
        });
        expect(axios_1.default.post).toHaveBeenCalledTimes(2);
    });
});

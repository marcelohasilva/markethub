import { AbstractTokenizer } from './AbstractTokenizer.js';
/**
 * Base for a tokenizer which can read from any position of a source of known size.
 * An implementation provides `fileInfo` and `readAt()`; the cursor, option validation and token decoding are shared.
 */
export class AbstractRandomAccessTokenizer extends AbstractTokenizer {
    /**
     * Read buffer from tokenizer
     * @param uint8Array - Target Uint8Array to fill with data read from the source
     * @param options - Read behaviour options
     * @returns Promise with number of bytes read
     */
    async readBuffer(uint8Array, options) {
        const normOptions = this.normalizeOptions(uint8Array, options);
        // Read through peekBuffer(), so a subclass which overrides it sees every read
        const bytesRead = await this.peekBuffer(uint8Array, normOptions);
        // Move the cursor only after a successful read
        this.position = normOptions.position + bytesRead;
        return bytesRead;
    }
    /**
     * Peek (read ahead) buffer from tokenizer
     * @param uint8Array - Target Uint8Array to fill with data peeked from the source
     * @param options - Read behaviour options
     * @returns Promise with number of bytes peeked
     */
    async peekBuffer(uint8Array, options) {
        return this.readAt(uint8Array, this.normalizeOptions(uint8Array, options));
    }
    supportsRandomAccess() {
        return true;
    }
    setPosition(position) {
        this.validateLength(position, 'position');
        this.position = position;
    }
}

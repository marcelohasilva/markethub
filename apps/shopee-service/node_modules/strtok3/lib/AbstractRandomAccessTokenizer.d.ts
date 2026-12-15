import { AbstractTokenizer } from './AbstractTokenizer.js';
import type { INormalizedReadChunkOptions, IRandomAccessFileInfo, IRandomAccessTokenizer, IReadChunkOptions } from './types.js';
/**
 * Base for a tokenizer which can read from any position of a source of known size.
 * An implementation provides `fileInfo` and `readAt()`; the cursor, option validation and token decoding are shared.
 */
export declare abstract class AbstractRandomAccessTokenizer extends AbstractTokenizer implements IRandomAccessTokenizer {
    abstract fileInfo: IRandomAccessFileInfo;
    /**
     * Copy bytes from a position of the source, without using or changing the cursor.
     * @param target - Target to fill from index 0
     * @param options - Validated position, length and partial-read behavior
     * @returns Number of bytes copied: `options.length`, or with `mayBeLess` the bytes available before EOF
     * @throws EndOfStreamError if the source ends within the range and `mayBeLess` is not set
     */
    protected abstract readAt(target: Uint8Array, options: INormalizedReadChunkOptions): Promise<number>;
    /**
     * Read buffer from tokenizer
     * @param uint8Array - Target Uint8Array to fill with data read from the source
     * @param options - Read behaviour options
     * @returns Promise with number of bytes read
     */
    readBuffer(uint8Array: Uint8Array, options?: IReadChunkOptions): Promise<number>;
    /**
     * Peek (read ahead) buffer from tokenizer
     * @param uint8Array - Target Uint8Array to fill with data peeked from the source
     * @param options - Read behaviour options
     * @returns Promise with number of bytes peeked
     */
    peekBuffer(uint8Array: Uint8Array, options?: IReadChunkOptions): Promise<number>;
    supportsRandomAccess(): boolean;
    setPosition(position: number): void;
}

export type GetoptMode = "aid" | "posix";

export interface GetoptOptions {
    mode?: GetoptMode;
    unknownFlags?: "error" | "operand";
}

export interface GetoptOptionDef {
    type?: "boolean" | "string" | "number" | "counter" | "typeFlag";
    short?: string;
    aliases?: string[];
    default?: any;
    optionalArg?: boolean;
    accumulate?: "array" | "hash";
    enum?: Array<string | number>;
    entityType?: string;
    action?: (value: any, key: string) => string | void;
}

export type GetoptSpec = Record<string, GetoptOptionDef | ((value: any, key: string) => string | void) | any>;

export interface GetoptToken {
    text: string;
    isQuoted: boolean;
}

export interface GetoptResult {
    flags: Record<string, any>;
    operands: string[];
    target: string;
    errors: string[];
    output: string;
    present: string[];
    hasFlag(name: string): boolean;
    isPresent(name: string): boolean;
}

export interface CommandDef {
    aliases?: string[];
    options?: GetoptSpec;
    description?: string;
    action?: (flags: Record<string, any>, operands: string[], target: string, context?: any) => string | void;
}

export interface DispatchResult {
    matched: boolean;
    command?: string;
    flags?: Record<string, any>;
    operands?: string[];
    target?: string;
    output?: string;
    errors?: string[];
    text?: string;
}

export interface SelfTestResultItem {
    name: string;
    passed: boolean;
    error?: string;
}

export interface SelfTestReport {
    passed: number;
    failed: number;
    total: number;
    results: SelfTestResultItem[];
    formatted: string;
}

export declare class Router {
    commands: Map<string, CommandDef & { name: string }>;
    command(name: string, def?: CommandDef): this;
    dispatch(input: string, context?: any): DispatchResult;
    help(options?: { cscp?: boolean }): string;
}

export interface AIDGetoptModule {
    name: string;
    version: string;
    gitHash: string;
    buildTime: string;
    info(): { name: string; version: string; core?: string; gitHash: string; buildTime: string; environment: string };
    diag(): string;
    loadCSCP(): any | null;
    unwrapCommandInput(input: string): string;
    tokenize(input: string, options?: GetoptOptions): GetoptToken[];
    getopt(input: string | Array<string | GetoptToken>, spec?: GetoptSpec, options?: GetoptOptions): GetoptResult;
    parse(input: string | Array<string | GetoptToken>, spec?: GetoptSpec, options?: GetoptOptions): GetoptResult;
    getoptLong(input: string | Array<string | GetoptToken>, spec?: GetoptSpec, options?: GetoptOptions): GetoptResult;
    posix(input: string | Array<string | GetoptToken>, spec?: GetoptSpec, options?: GetoptOptions): GetoptResult;
    compileSpec(rawSpec: GetoptSpec): Record<string, GetoptOptionDef>;
    CLI: typeof Router;
    Router: typeof Router;
    cli(): Router;
    selfTest(options?: { verbose?: boolean }): SelfTestReport;
    test(options?: { verbose?: boolean }): SelfTestReport;
}

declare const AIDGetopt: AIDGetoptModule;

export const name: AIDGetoptModule["name"];
export const version: AIDGetoptModule["version"];
export const gitHash: AIDGetoptModule["gitHash"];
export const buildTime: AIDGetoptModule["buildTime"];
export const info: AIDGetoptModule["info"];
export const diag: AIDGetoptModule["diag"];
export const loadCSCP: AIDGetoptModule["loadCSCP"];
export const unwrapCommandInput: AIDGetoptModule["unwrapCommandInput"];
export const tokenize: AIDGetoptModule["tokenize"];
export const getopt: AIDGetoptModule["getopt"];
export const parse: AIDGetoptModule["parse"];
export const getoptLong: AIDGetoptModule["getoptLong"];
export const posix: AIDGetoptModule["posix"];
export const compileSpec: AIDGetoptModule["compileSpec"];
export const cli: AIDGetoptModule["cli"];
export const selfTest: AIDGetoptModule["selfTest"];
export const test: AIDGetoptModule["test"];

export default AIDGetopt;

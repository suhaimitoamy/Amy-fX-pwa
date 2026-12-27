// AlphaResin lexer.ts + parser.ts, 22b89e4. Modified: TS stripped, bundled for a classic worker. See NOTICE and LICENSE.
(function(){
class ResinSyntaxError extends Error {
    line;
    col;
    constructor(message, line, col){
        super(`${message} (line ${line}, column ${col})`), this.line = line, this.col = col;
        this.name = "ResinSyntaxError";
    }
}
const KEYWORDS = new Set([
    "and",
    "or",
    "not",
    "if",
    "else",
    "for",
    "to",
    "by",
    "in",
    "while",
    "switch",
    "var",
    "varip",
    "import",
    "export",
    "method",
    "type",
    "enum",
    "true",
    "false",
    "break",
    "continue",
    "as"
]);
const OPERATORS = [
    "=>",
    ":=",
    "+=",
    "-=",
    "*=",
    "/=",
    "%=",
    "==",
    "!=",
    "<=",
    ">=",
    "+",
    "-",
    "*",
    "/",
    "%",
    "<",
    ">",
    "=",
    "?",
    ":",
    ",",
    ".",
    "(",
    ")",
    "[",
    "]"
];
const CONTINUES = new Set([
    "+",
    "-",
    "*",
    "/",
    "%",
    "<",
    ">",
    "<=",
    ">=",
    "==",
    "!=",
    "?",
    ":",
    ",",
    "and",
    "or",
    "not",
    "=",
    ":=",
    "+=",
    "-=",
    "*=",
    "/=",
    "%="
]);
function splitComment(raw) {
    let quote = null;
    for(let i = 0; i < raw.length; i++){
        const c = raw[i];
        if (quote) {
            if (c === "\\") i++;
            else if (c === quote) quote = null;
        } else if (c === '"' || c === "'") quote = c;
        else if (c === "/" && raw[i + 1] === "/") return {
            code: raw.slice(0, i),
            comment: raw.slice(i + 2)
        };
    }
    return {
        code: raw,
        comment: null
    };
}
function indentOf(text) {
    let n = 0;
    for (const c of text){
        if (c === " ") n += 1;
        else if (c === "\t") n += 4;
        else break;
    }
    return n;
}
function lex(source) {
    const annotations = [];
    const lines = [];
    source.replace(/^﻿/, "").split(/\r\n|\r|\n/).forEach((raw, k)=>{
        const { code, comment } = splitComment(raw);
        if (comment !== null) {
            const m = /^@(\w+)(?:\s*=\s*|\s+)?(.*)$/.exec(comment.trim());
            if (m && code.trim() === "") annotations.push({
                name: m[1],
                value: m[2].trim(),
                line: k + 1,
                col: raw.indexOf("//") + 1
            });
        }
        if (code.trim() === "") return;
        const indent = indentOf(code);
        const lead = code.length - code.trimStart().length;
        lines.push({
            line: k + 1,
            indent,
            text: code.trimEnd().slice(lead),
            col: lead + 1
        });
    });
    const tokens = [];
    const stack = [
        0
    ];
    let depth = 0;
    let last = null;
    const push = (t)=>{
        tokens.push(t);
        last = t;
    };
    for (const ph of lines){
        const lastToken = last;
        const wraps = tokens.length > 0 && (depth > 0 || ph.indent % 4 !== 0 && ph.indent > stack[stack.length - 1] || lastToken !== null && (lastToken.kind === "op" || lastToken.kind === "keyword") && CONTINUES.has(lastToken.value) && ph.indent > stack[stack.length - 1]);
        if (!wraps) {
            if (tokens.length > 0) push({
                kind: "newline",
                value: "",
                line: ph.line,
                col: 1
            });
            if (ph.indent % 4 !== 0) throw new ResinSyntaxError("Indentation must be a multiple of 4 spaces (or a tab) for a block", ph.line, 1);
            const top = stack[stack.length - 1];
            if (ph.indent > top) {
                if (ph.indent !== top + 4) throw new ResinSyntaxError("A block is indented one level (4 spaces) deeper than its parent", ph.line, 1);
                stack.push(ph.indent);
                push({
                    kind: "indent",
                    value: "",
                    line: ph.line,
                    col: 1
                });
            } else {
                while(ph.indent < stack[stack.length - 1]){
                    stack.pop();
                    push({
                        kind: "dedent",
                        value: "",
                        line: ph.line,
                        col: 1
                    });
                }
                if (ph.indent !== stack[stack.length - 1]) throw new ResinSyntaxError("This line's indentation matches no open block", ph.line, 1);
            }
        }
        depth = scanLine(ph, tokens, depth, push);
    }
    if (depth > 0) throw new ResinSyntaxError("A bracket is never closed", lines[lines.length - 1]?.line ?? 1, 1);
    const end = (lines[lines.length - 1]?.line ?? 0) + 1;
    if (tokens.length > 0) tokens.push({
        kind: "newline",
        value: "",
        line: end,
        col: 1
    });
    while(stack.length > 1){
        stack.pop();
        tokens.push({
            kind: "dedent",
            value: "",
            line: end,
            col: 1
        });
    }
    tokens.push({
        kind: "eof",
        value: "",
        line: end,
        col: 1
    });
    const v = annotations.find((a)=>a.name === "version");
    const version = v && /^\d+$/.test(v.value) ? Number(v.value) : null;
    return {
        tokens,
        annotations,
        version
    };
}
function scanLine(ph, out, depth, push) {
    const s = ph.text;
    let i = 0;
    const at = (k)=>({
            line: ph.line,
            col: ph.col + k
        });
    while(i < s.length){
        const c = s[i];
        if (c === " " || c === "\t") {
            i++;
            continue;
        }
        const start = i;
        if (/[0-9]/.test(c) || c === "." && /[0-9]/.test(s[i + 1] ?? "")) {
            const m = /^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(s.slice(i));
            i += m[0].length;
            push({
                kind: "number",
                value: m[0],
                ...at(start)
            });
            continue;
        }
        if (c === '"' || c === "'") {
            let value = "";
            i++;
            for(;;){
                if (i >= s.length) throw new ResinSyntaxError("A string is never closed", ph.line, ph.col + start);
                const d = s[i];
                if (d === c) {
                    i++;
                    break;
                }
                if (d === "\\") {
                    const e = s[i + 1] ?? "";
                    value += e === "n" ? "\n" : e === "t" ? "\t" : e === "r" ? "\r" : e === "u" && /^[0-9a-fA-F]{4}$/.test(s.slice(i + 2, i + 6)) ? String.fromCharCode(parseInt(s.slice(i + 2, i + 6), 16)) : e;
                    i += e === "u" && /^[0-9a-fA-F]{4}$/.test(s.slice(i + 2, i + 6)) ? 6 : 2;
                    continue;
                }
                value += d;
                i++;
            }
            push({
                kind: "string",
                value,
                ...at(start)
            });
            continue;
        }
        if (c === "#") {
            const m = /^#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6})(?![0-9a-zA-Z_])/.exec(s.slice(i));
            if (!m) throw new ResinSyntaxError("A colour literal is #RRGGBB or #RRGGBBAA", ph.line, ph.col + start);
            i += m[0].length;
            push({
                kind: "color",
                value: m[0].toLowerCase(),
                ...at(start)
            });
            continue;
        }
        if (/[A-Za-z_]/.test(c)) {
            const m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(s.slice(i));
            i += m[0].length;
            push({
                kind: KEYWORDS.has(m[0]) ? "keyword" : "ident",
                value: m[0],
                ...at(start)
            });
            continue;
        }
        const op = OPERATORS.find((o)=>s.startsWith(o, i));
        if (!op) throw new ResinSyntaxError(`Unexpected character "${c}"`, ph.line, ph.col + start);
        i += op.length;
        if (op === "(" || op === "[") depth++;
        else if (op === ")" || op === "]") {
            depth--;
            if (depth < 0) throw new ResinSyntaxError(`"${op}" closes nothing`, ph.line, ph.col + start);
        }
        push({
            kind: "op",
            value: op,
            ...at(start)
        });
    }
    void out;
    return depth;
}

const QUALIFIERS = new Set([
    "const",
    "simple",
    "series",
    "input"
]);
const ASSIGN_OPS = new Set([
    ":=",
    "+=",
    "-=",
    "*=",
    "/=",
    "%="
]);
const VERSIONS = [
    5,
    6
];
function parse(source) {
    const { tokens, annotations, version } = lex(source);
    const v = annotations.find((x)=>x.name === "version");
    if (version === null || !VERSIONS.includes(version)) {
        const said = version === null ? "doesn't say its version (//@version=6 on the first line)" : `is version ${version}`;
        throw new ResinSyntaxError(`AlphaResin reads versions 5 and 6; this script ${said}. TradingView's Pine Editor can convert an older script to v6`, v?.line ?? 1, v?.col ?? 1);
    }
    const p = new Parser(softKeywords(tokens));
    const body = p.statements(true);
    return {
        kind: "Script",
        version,
        annotations,
        body
    };
}
function softKeywords(tokens) {
    return tokens.map((tok, k)=>{
        if (tok.kind !== "keyword" || ![
            "type",
            "enum",
            "method"
        ].includes(tok.value)) return tok;
        const prev = tokens[k - 1];
        const startsStatement = !prev || [
            "newline",
            "indent",
            "dedent"
        ].includes(prev.kind) || prev.kind === "keyword" && prev.value === "export";
        const next = tokens[k + 1];
        const after = tokens[k + 2];
        const declares = startsStatement && next?.kind === "ident" && (tok.value === "method" ? after?.kind === "op" && after.value === "(" : !after || after.kind === "newline" || after.kind === "eof");
        return declares ? tok : {
            ...tok,
            kind: "ident"
        };
    });
}
class Parser {
    t;
    i = 0;
    constructor(t){
        this.t = t;
    }
    peek(k = 0) {
        return this.t[Math.min(this.i + k, this.t.length - 1)];
    }
    next() {
        const tok = this.peek();
        if (this.i < this.t.length - 1) this.i++;
        return tok;
    }
    is(kind, value, k = 0) {
        const tok = this.peek(k);
        return tok.kind === kind && (value === undefined || tok.value === value);
    }
    isOp(value, k = 0) {
        return this.is("op", value, k);
    }
    isKw(value, k = 0) {
        return this.is("keyword", value, k);
    }
    fail(message, tok = this.peek()) {
        const found = tok.kind === "newline" ? "the end of the line" : tok.kind === "eof" ? "the end of the script" : tok.kind === "indent" || tok.kind === "dedent" ? "a change of indentation" : `"${tok.value}"`;
        throw new ResinSyntaxError(`${message}, found ${found}`, tok.line, tok.col);
    }
    expectOp(value) {
        if (!this.isOp(value)) this.fail(`Expected "${value}"`);
        return this.next();
    }
    expectKw(value) {
        if (!this.isKw(value)) this.fail(`Expected "${value}"`);
        return this.next();
    }
    ident(what = "a name") {
        if (!this.is("ident")) this.fail(`Expected ${what}`);
        return this.next();
    }
    memberName() {
        if (this.is("ident") || this.is("keyword")) return this.next();
        return this.fail("Expected a name after the dot");
    }
    pos(tok) {
        return {
            line: tok.line,
            col: tok.col
        };
    }
    attempt(fn) {
        const save = this.i;
        try {
            return fn();
        } catch (e) {
            if (!(e instanceof ResinSyntaxError)) throw e;
            this.i = save;
            return null;
        }
    }
    skipNewlines() {
        while(this.is("newline"))this.next();
    }
    statements(top = false) {
        const out = [];
        for(;;){
            this.skipNewlines();
            if (this.is("eof")) {
                if (!top) this.fail("Expected the block to end");
                return out;
            }
            if (this.is("dedent")) {
                if (top) this.fail("Unexpected change of indentation");
                return out;
            }
            out.push(...this.line());
        }
    }
    line() {
        const out = [
            this.statement()
        ];
        while(this.isOp(",")){
            this.next();
            if (this.is("newline") || this.is("eof") || this.is("dedent")) break;
            out.push(this.statement());
        }
        const prev = this.t[this.i - 1];
        if (prev?.kind !== "dedent" && !this.is("newline") && !this.is("eof") && !this.is("dedent")) this.fail("Expected the end of the line");
        return out;
    }
    block() {
        if (!this.is("newline")) this.fail("Expected a new line with an indented block");
        this.skipNewlines();
        if (!this.is("indent")) this.fail("Expected an indented block (4 spaces deeper)");
        this.next();
        const body = this.statements();
        this.next();
        return body;
    }
    arrowBody() {
        if (this.is("newline")) return this.block();
        const out = [
            this.statement()
        ];
        while(this.isOp(",")){
            this.next();
            if (this.is("newline") || this.is("eof") || this.is("dedent")) break;
            out.push(this.statement());
        }
        return out;
    }
    statement() {
        const tok = this.peek();
        if (tok.kind === "keyword") {
            switch(tok.value){
                case "import":
                    return this.importStmt();
                case "export":
                    return this.exported();
                case "type":
                    return this.typeDecl(false);
                case "enum":
                    return this.enumDecl(false);
                case "method":
                    return this.functionDecl(false);
                case "break":
                    this.next();
                    return {
                        kind: "Break",
                        ...this.pos(tok)
                    };
                case "continue":
                    this.next();
                    return {
                        kind: "Continue",
                        ...this.pos(tok)
                    };
                case "if":
                case "for":
                case "while":
                case "switch":
                    return this.control();
                case "var":
                case "varip":
                    return this.varDecl();
            }
        }
        if (this.isFunctionStart()) return this.functionDecl(false);
        if (this.isOp("[")) {
            const tuple = this.attempt(()=>this.tupleDecl());
            if (tuple) return tuple;
        }
        const decl = this.attempt(()=>this.varDecl());
        if (decl) return decl;
        const expr = this.expr();
        if (this.is("op") && ASSIGN_OPS.has(this.peek().value)) {
            if (expr.kind !== "Ident" && expr.kind !== "Member") this.fail("Only a variable or a field can be assigned");
            const op = this.next().value;
            return {
                kind: "Assign",
                op,
                target: expr,
                value: this.expr(),
                line: expr.line,
                col: expr.col
            };
        }
        return {
            kind: "ExprStmt",
            expr,
            line: expr.line,
            col: expr.col
        };
    }
    exported() {
        this.expectKw("export");
        if (this.isKw("type")) return this.typeDecl(true);
        if (this.isKw("enum")) return this.enumDecl(true);
        return this.functionDecl(true);
    }
    importStmt() {
        const start = this.expectKw("import");
        let path = "";
        while(!this.is("newline") && !this.is("eof") && !this.isKw("as"))path += this.next().value;
        if (!/^[\w]+\/[\w]+\/\d+$/.test(path)) this.fail("An import reads `import user/library/version`", start);
        let alias = null;
        if (this.isKw("as")) {
            this.next();
            alias = this.ident("an alias").value;
        }
        return {
            kind: "ImportStmt",
            path,
            alias,
            ...this.pos(start)
        };
    }
    typeDecl(exported) {
        const start = this.expectKw("type");
        const name = this.ident("a type name").value;
        if (!this.is("newline")) this.fail("Expected the type's fields on the following lines");
        this.skipNewlines();
        if (!this.is("indent")) this.fail("Expected the type's fields, indented");
        this.next();
        const fields = [];
        for(;;){
            this.skipNewlines();
            if (this.is("dedent") || this.is("eof")) break;
            const at = this.peek();
            const varip = this.isKw("varip") ? (this.next(), true) : false;
            const type = this.typeRef();
            const field = this.ident("a field name").value;
            const def = this.isOp("=") ? (this.next(), this.expr()) : null;
            fields.push({
                name: field,
                type,
                varip,
                default: def,
                ...this.pos(at)
            });
        }
        if (this.is("dedent")) this.next();
        return {
            kind: "TypeDecl",
            name,
            exported,
            fields,
            ...this.pos(start)
        };
    }
    enumDecl(exported) {
        const start = this.expectKw("enum");
        const name = this.ident("an enum name").value;
        if (!this.is("newline")) this.fail("Expected the enum's members on the following lines");
        this.skipNewlines();
        if (!this.is("indent")) this.fail("Expected the enum's members, indented");
        this.next();
        const members = [];
        for(;;){
            this.skipNewlines();
            if (this.is("dedent") || this.is("eof")) break;
            const m = this.ident("an enum member");
            let title = null;
            if (this.isOp("=")) {
                this.next();
                if (!this.is("string")) this.fail("An enum member's title is a string");
                title = this.next().value;
            }
            members.push({
                name: m.value,
                title,
                ...this.pos(m)
            });
        }
        if (this.is("dedent")) this.next();
        return {
            kind: "EnumDecl",
            name,
            exported,
            members,
            ...this.pos(start)
        };
    }
    isFunctionStart() {
        let k = 0;
        if (this.isKw("method", k)) k++;
        if (!this.is("ident", undefined, k) || !this.isOp("(", k + 1)) return false;
        let depth = 0;
        for(let j = k + 1;; j++){
            const tok = this.peek(j);
            if (tok.kind === "eof" || tok.kind === "newline") return false;
            if (tok.kind === "op" && (tok.value === "(" || tok.value === "[")) depth++;
            if (tok.kind === "op" && (tok.value === ")" || tok.value === "]")) {
                depth--;
                if (depth === 0) return this.isOp("=>", j + 1);
            }
        }
    }
    functionDecl(exported) {
        const start = this.peek();
        const method = this.isKw("method") ? (this.next(), true) : false;
        const name = this.ident("a function name").value;
        this.expectOp("(");
        const params = [];
        while(!this.isOp(")")){
            params.push(this.param());
            if (!this.isOp(")")) this.expectOp(",");
        }
        this.expectOp(")");
        this.expectOp("=>");
        const body = this.arrowBody();
        return {
            kind: "FunctionDecl",
            name,
            exported,
            method,
            params,
            body,
            ...this.pos(start)
        };
    }
    param() {
        const start = this.peek();
        const qualifier = this.qualifier();
        const typed = this.attempt(()=>{
            const type = this.typeRef();
            if (!this.is("ident")) this.fail("Expected a parameter name");
            return type;
        });
        const name = this.ident("a parameter name").value;
        const def = this.isOp("=") ? (this.next(), this.expr()) : null;
        return {
            name,
            type: typed,
            qualifier,
            default: def,
            ...this.pos(start)
        };
    }
    qualifier() {
        const tok = this.peek();
        if (tok.kind === "ident" && QUALIFIERS.has(tok.value) && this.is("ident", undefined, 1)) {
            this.next();
            return tok.value;
        }
        return null;
    }
    typeRef() {
        const start = this.ident("a type");
        let name = start.value;
        while(this.isOp(".") && this.is("ident", undefined, 1)){
            this.next();
            name += `.${this.next().value}`;
        }
        const args = [];
        if (this.isOp("<")) {
            this.next();
            args.push(this.typeRef());
            while(this.isOp(",")){
                this.next();
                args.push(this.typeRef());
            }
            this.expectOp(">");
        }
        let array = false;
        if (this.isOp("[") && this.isOp("]", 1)) {
            this.next();
            this.next();
            array = true;
        }
        return {
            kind: "Type",
            name,
            args,
            array,
            ...this.pos(start)
        };
    }
    varDecl() {
        const start = this.peek();
        const mode = this.isKw("var") ? "var" : this.isKw("varip") ? "varip" : null;
        if (mode) this.next();
        const qualifier = this.qualifier();
        const type = this.attempt(()=>{
            const ty = this.typeRef();
            if (!this.is("ident") || !this.isOp("=", 1)) this.fail("Not a typed declaration");
            return ty;
        });
        const name = this.ident("a variable name").value;
        this.expectOp("=");
        const value = this.expr();
        return {
            kind: "VarDecl",
            mode,
            qualifier,
            type,
            name,
            value,
            ...this.pos(start)
        };
    }
    tupleDecl() {
        const start = this.expectOp("[");
        const names = [
            this.ident().value
        ];
        while(this.isOp(",")){
            this.next();
            names.push(this.ident().value);
        }
        this.expectOp("]");
        this.expectOp("=");
        return {
            kind: "TupleDecl",
            names,
            value: this.expr(),
            ...this.pos(start)
        };
    }
    control() {
        const tok = this.peek();
        switch(tok.value){
            case "if":
                return this.ifNode();
            case "for":
                return this.forNode();
            case "while":
                {
                    this.next();
                    const cond = this.expr();
                    return {
                        kind: "While",
                        cond,
                        body: this.block(),
                        ...this.pos(tok)
                    };
                }
            default:
                return this.switchNode();
        }
    }
    ifNode() {
        const start = this.expectKw("if");
        const cond = this.expr();
        const then = this.block();
        let otherwise = null;
        if (this.isKw("else")) {
            this.next();
            otherwise = this.isKw("if") ? this.ifNode() : this.block();
        }
        return {
            kind: "If",
            cond,
            then,
            else: otherwise,
            ...this.pos(start)
        };
    }
    forNode() {
        const start = this.expectKw("for");
        if (this.isOp("[")) {
            this.next();
            const names = [
                this.ident().value
            ];
            this.expectOp(",");
            names.push(this.ident().value);
            this.expectOp("]");
            this.expectKw("in");
            const iterable = this.expr();
            return {
                kind: "ForIn",
                names,
                iterable,
                body: this.block(),
                ...this.pos(start)
            };
        }
        if (this.is("ident") && this.is("ident", undefined, 1)) this.next();
        const name = this.ident("a loop variable").value;
        if (this.isKw("in")) {
            this.next();
            const iterable = this.expr();
            return {
                kind: "ForIn",
                names: [
                    name
                ],
                iterable,
                body: this.block(),
                ...this.pos(start)
            };
        }
        this.expectOp("=");
        const from = this.expr();
        this.expectKw("to");
        const to = this.expr();
        const step = this.isKw("by") ? (this.next(), this.expr()) : null;
        return {
            kind: "For",
            counter: name,
            from,
            to,
            step,
            body: this.block(),
            ...this.pos(start)
        };
    }
    switchNode() {
        const start = this.expectKw("switch");
        const subject = this.is("newline") ? null : this.expr();
        if (!this.is("newline")) this.fail("Expected the cases on the following lines");
        this.skipNewlines();
        if (!this.is("indent")) this.fail("Expected the switch's cases, indented");
        this.next();
        const cases = [];
        for(;;){
            this.skipNewlines();
            if (this.is("dedent") || this.is("eof")) break;
            const at = this.peek();
            const match = this.isOp("=>") ? null : this.expr();
            this.expectOp("=>");
            cases.push({
                match,
                body: this.arrowBody(),
                ...this.pos(at)
            });
        }
        if (this.is("dedent")) this.next();
        return {
            kind: "Switch",
            subject,
            cases,
            ...this.pos(start)
        };
    }
    expr() {
        if (this.is("keyword") && [
            "if",
            "for",
            "while",
            "switch"
        ].includes(this.peek().value)) return this.control();
        return this.ternary();
    }
    ternary() {
        const cond = this.or();
        if (!this.isOp("?")) return cond;
        this.next();
        const then = this.expr();
        this.expectOp(":");
        const otherwise = this.expr();
        return {
            kind: "Ternary",
            cond,
            then,
            else: otherwise,
            line: cond.line,
            col: cond.col
        };
    }
    binary(next, ops, keyword = false) {
        let left = next();
        while(keyword ? this.is("keyword") && ops.includes(this.peek().value) : this.is("op") && ops.includes(this.peek().value)){
            const op = this.next().value;
            const right = next();
            left = {
                kind: "Binary",
                op,
                left,
                right,
                line: left.line,
                col: left.col
            };
        }
        return left;
    }
    or = ()=>this.binary(this.and, [
            "or"
        ], true);
    and = ()=>this.binary(this.equality, [
            "and"
        ], true);
    equality = ()=>this.binary(this.comparison, [
            "==",
            "!="
        ]);
    comparison = ()=>this.binary(this.additive, [
            "<",
            ">",
            "<=",
            ">="
        ]);
    additive = ()=>this.binary(this.multiplicative, [
            "+",
            "-"
        ]);
    multiplicative = ()=>this.binary(this.unary, [
            "*",
            "/",
            "%"
        ]);
    unary = ()=>{
        const tok = this.peek();
        if (tok.kind === "op" && (tok.value === "-" || tok.value === "+") || tok.kind === "keyword" && tok.value === "not") {
            this.next();
            return {
                kind: "Unary",
                op: tok.value,
                operand: this.unary(),
                ...this.pos(tok)
            };
        }
        return this.postfix();
    };
    postfix() {
        let e = this.primary();
        for(;;){
            if (this.isOp(".")) {
                this.next();
                const name = this.memberName();
                e = {
                    kind: "Member",
                    object: e,
                    name: name.value,
                    line: e.line,
                    col: e.col
                };
            } else if (this.isOp("(")) {
                e = this.call(e, []);
            } else if (this.isOp("<") && (e.kind === "Ident" || e.kind === "Member")) {
                const callee = e;
                const generic = this.attempt(()=>{
                    this.next();
                    const args = [
                        this.typeRef()
                    ];
                    while(this.isOp(",")){
                        this.next();
                        args.push(this.typeRef());
                    }
                    this.expectOp(">");
                    if (!this.isOp("(")) this.fail("Not a generic call");
                    return this.call(callee, args);
                });
                if (!generic) return e;
                e = generic;
            } else if (this.isOp("[")) {
                this.next();
                const offset = this.expr();
                this.expectOp("]");
                e = {
                    kind: "Index",
                    object: e,
                    offset,
                    line: e.line,
                    col: e.col
                };
            } else return e;
        }
    }
    call(callee, typeArgs) {
        this.expectOp("(");
        const args = [];
        while(!this.isOp(")")){
            if (this.is("ident") && this.isOp("=", 1)) {
                const name = this.next().value;
                this.next();
                args.push({
                    name,
                    value: this.expr()
                });
            } else args.push({
                name: null,
                value: this.expr()
            });
            if (!this.isOp(")")) this.expectOp(",");
        }
        this.expectOp(")");
        return {
            kind: "Call",
            callee,
            typeArgs,
            args,
            line: callee.line,
            col: callee.col
        };
    }
    primary() {
        const tok = this.peek();
        switch(tok.kind){
            case "number":
                {
                    this.next();
                    return {
                        kind: "Number",
                        value: Number(tok.value),
                        int: /^\d+$/.test(tok.value),
                        raw: tok.value,
                        ...this.pos(tok)
                    };
                }
            case "string":
                this.next();
                return {
                    kind: "String",
                    value: tok.value,
                    ...this.pos(tok)
                };
            case "color":
                this.next();
                return {
                    kind: "Color",
                    value: tok.value,
                    ...this.pos(tok)
                };
            case "ident":
                this.next();
                return {
                    kind: "Ident",
                    name: tok.value,
                    ...this.pos(tok)
                };
            case "keyword":
                if (tok.value === "true" || tok.value === "false") {
                    this.next();
                    return {
                        kind: "Bool",
                        value: tok.value === "true",
                        ...this.pos(tok)
                    };
                }
                if ([
                    "if",
                    "for",
                    "while",
                    "switch"
                ].includes(tok.value)) return this.control();
                break;
            case "op":
                if (tok.value === "(") {
                    this.next();
                    const inner = this.expr();
                    this.expectOp(")");
                    return inner;
                }
                if (tok.value === "[") {
                    this.next();
                    const items = [];
                    while(!this.isOp("]")){
                        items.push(this.expr());
                        if (!this.isOp("]")) this.expectOp(",");
                    }
                    this.expectOp("]");
                    return {
                        kind: "Tuple",
                        items,
                        ...this.pos(tok)
                    };
                }
                break;
        }
        return this.fail("Expected a value");
    }
}

globalThis.parsePine=parse;
})();

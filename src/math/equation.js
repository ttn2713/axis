// Pure equation parsing/formatting. No DOM or game-state dependencies.

function formatNumber(value) {
  return Number(value.toFixed(2)).toString();
}

const SUPERSCRIPT_DIGITS = {
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
  "-": "⁻",
  "+": "⁺",
};

const SUPERSCRIPT_VALUES = {
  "⁰": "0",
  "¹": "1",
  "²": "2",
  "³": "3",
  "⁴": "4",
  "⁵": "5",
  "⁶": "6",
  "⁷": "7",
  "⁸": "8",
  "⁹": "9",
  "⁻": "-",
  "⁺": "+",
};

function formatEquationExponents(value, caret = String(value || "").length) {
  const source = String(value || "");
  const map = new Array(source.length + 1).fill(0);
  let output = "";
  let index = 0;

  while (index < source.length) {
    map[index] = output.length;
    const character = source[index];
    if (character === "*") {
      output += "·";
      index += 1;
      map[index] = output.length;
      continue;
    }
    if (character === "^") {
      let end = index + 1;
      let sign = "";
      if (source[end] === "+" || source[end] === "-") {
        sign = source[end];
        end += 1;
      }
      const digitsStart = end;
      while (end < source.length && source[end] >= "0" && source[end] <= "9") end += 1;
      if (end > digitsStart) {
        output += sign === "-" ? "⁻" : sign === "+" ? "⁺" : "";
        for (let k = digitsStart; k < end; k += 1) {
          output += SUPERSCRIPT_DIGITS[source[k]];
        }
        for (let k = index; k <= end; k += 1) map[k] = output.length;
        index = end;
        continue;
      }
    }

    if (
      source[index] >= "0" &&
      source[index] <= "9" &&
      output.length > 0 &&
      SUPERSCRIPT_VALUES[output[output.length - 1]] !== undefined &&
      SUPERSCRIPT_VALUES[output[output.length - 1]] >= "0" &&
      SUPERSCRIPT_VALUES[output[output.length - 1]] <= "9"
    ) {
      output += SUPERSCRIPT_DIGITS[source[index]];
      index += 1;
      map[index] = output.length;
      continue;
    }

    output += character;
    index += 1;
    map[index] = output.length;
  }

  const safeCaret = Math.max(0, Math.min(source.length, Number.isFinite(caret) ? caret : source.length));
  return { value: output, caret: map[safeCaret] ?? output.length };
}

function normalizeSuperscripts(source) {
  const text = String(source || "");
  let output = "";
  let index = 0;
  while (index < text.length) {
    if (SUPERSCRIPT_VALUES[text[index]] !== undefined) {
      let value = "";
      while (index < text.length && SUPERSCRIPT_VALUES[text[index]] !== undefined) {
        value += SUPERSCRIPT_VALUES[text[index]];
        index += 1;
      }
      if (value.startsWith("-") || value.startsWith("+")) {
        output += `^(${value})`;
      } else {
        output += `^${value}`;
      }
      continue;
    }
    output += text[index];
    index += 1;
  }
  return output;
}

function updateConfigPreview() {
  if (!game.config) {
    game.configPreview = null;
    return;
  }
  const building = game.buildings.find((candidate) => candidate.id === game.config.buildingId);
  if (!building) {
    game.configPreview = null;
    return;
  }

  if (building.type === "healer") {
    const input = document.getElementById("configNumber");
    const threshold = Number.parseFloat(input ? input.value : "");
    game.configPreview = {
      buildingId: building.id,
      type: "healer",
      threshold: Number.isFinite(threshold) ? threshold : null,
    };
    return;
  }

  const equationInput = document.getElementById("configEquation");
  const source = equationInput ? equationInput.value : "";
  const preview = {
    buildingId: building.id,
    type: building.type,
    equationFn: null,
    valid: false,
    degree: null,
  };

  try {
    const parsed = parseEquationSource(source, building.type);
    preview.equationFn = parsed.fn;
    preview.degree = polynomialDegree(parsed.coefficients);
    const isFireball = building.type === "fireball";
    const degreeOk = isFireball ? preview.degree === 2 : preview.degree !== null && preview.degree <= 1;
    if (isFireball) {
      preview.valid = Boolean(degreeOk && fireballRangeHasArea(parsed.fn, building));
    } else {
      const volume = defenseVolume(building);
      const entryRight = findPathIntersection(parsed.fn, volume, 1);
      const entryLeft = findPathIntersection(parsed.fn, volume, -1);
      preview.valid = Boolean(degreeOk && (entryRight || entryLeft));
    }
  } catch (error) {
    preview.equationFn = null;
  }

  game.configPreview = preview;
}

function parseEquationSource(source, type) {
  let raw = normalizeSuperscripts(
    String(source || "")
      .replace(/＝/g, "=")
      .replace(/[−–—]/g, "-")
      .replace(/＜/g, "<")
      .replace(/＞/g, ">")
      .replace(/[·⋅×]/g, "*")
      .replace(/π/g, "pi")
  ).trim();

  const verticalMessage = type === "tower" ? "基础箭塔无法垂直打击" : "火球炮塔无法垂直打击";
  if (!raw) throw new Error("方程式无法识别");
  if (/^x\s*=/i.test(raw)) throw new Error(verticalMessage);

  let expression = raw;
  const equalsIndex = raw.indexOf("=");
  if (equalsIndex >= 0) {
    if (raw.indexOf("=", equalsIndex + 1) >= 0) throw new Error("方程式无法识别");
    const left = raw.slice(0, equalsIndex).trim().toLowerCase();
    const right = raw.slice(equalsIndex + 1).trim();
    if (left === "x") throw new Error(verticalMessage);
    if (left !== "y") throw new Error("方程式无法识别");
    expression = right;
  }
  if (!expression) throw new Error("方程式无法识别");

  const ast = parseMathExpression(expression);
  return {
    fn: (x) => evalMath(ast, x),
    coefficients: polynomialCoefficients(ast),
  };
}

function polynomialDegree(coefficients) {
  if (!coefficients) return null;
  for (let degree = coefficients.length - 1; degree >= 0; degree -= 1) {
    if (Math.abs(coefficients[degree]) > 1e-9) return degree;
  }
  return 0;
}

function polynomialCoefficients(node) {
  if (!node) return null;
  if (node.type === "number") return [node.value];
  if (node.type === "variable") return [0, 1];
  if (node.type === "negate") {
    const values = polynomialCoefficients(node.value);
    return values ? values.map((value) => -value) : null;
  }
  if (node.type === "function") return null;

  const left = polynomialCoefficients(node.left);
  const right = polynomialCoefficients(node.right);
  if (!left || !right) return null;

  if (node.op === "+" || node.op === "-") {
    const length = Math.max(left.length, right.length);
    const result = new Array(length).fill(0);
    for (let i = 0; i < left.length; i += 1) result[i] += left[i];
    for (let i = 0; i < right.length; i += 1) result[i] += node.op === "-" ? -right[i] : right[i];
    return result;
  }

  if (node.op === "*") {
    if (left.length + right.length - 1 > 8) return null;
    const result = new Array(left.length + right.length - 1).fill(0);
    for (let i = 0; i < left.length; i += 1) {
      for (let j = 0; j < right.length; j += 1) result[i + j] += left[i] * right[j];
    }
    return result;
  }

  if (node.op === "/") {
    if (right.length > 1 || Math.abs(right[0]) < 1e-9) return null;
    return left.map((value) => value / right[0]);
  }

  if (node.op === "^") {
    if (right.length !== 1) return null;
    const exponent = right[0];
    if (!Number.isInteger(exponent) || exponent < 0 || exponent > 6) return null;
    let result = [1];
    for (let i = 0; i < exponent; i += 1) {
      const product = new Array(result.length + left.length - 1).fill(0);
      for (let a = 0; a < result.length; a += 1) {
        for (let b = 0; b < left.length; b += 1) product[a + b] += result[a] * left[b];
      }
      result = product;
    }
    return result;
  }

  return null;
}

function parseMathExpression(source) {
  const tokens = tokenizeMath(source);
  let position = 0;

  const peek = () => tokens[position];
  const consume = () => tokens[position++];
  const isOp = (value) => peek() && peek().type === "op" && peek().value === value;
  const startsPrimary = (token) => {
    if (!token) return false;
    if (token.type === "num") return true;
    if (token.type === "name") return true;
    return token.type === "op" && token.value === "(";
  };

  function parsePrimary() {
    const token = consume();
    if (!token) throw new Error("方程式无法识别");
    if (token.type === "num") return { type: "number", value: token.value };
    if (token.type === "op" && token.value === "(") {
      const node = parseExpression();
      if (!isOp(")")) throw new Error("方程式无法识别");
      consume();
      return node;
    }
    if (token.type === "name") {
      if (token.value === "x") return { type: "variable" };
      if (token.value === "pi") return { type: "number", value: Math.PI };
      if (token.value === "e") return { type: "number", value: Math.E };
      if (MATH_FUNCTIONS.has(token.value)) {
        if (!isOp("(")) throw new Error("方程式无法识别");
        consume();
        const argument = parseExpression();
        if (!isOp(")")) throw new Error("方程式无法识别");
        consume();
        return { type: "function", name: token.value, argument };
      }
    }
    throw new Error("方程式无法识别");
  }

  function parseUnary() {
    if (isOp("+")) {
      consume();
      return parseUnary();
    }
    if (isOp("-")) {
      consume();
      return { type: "negate", value: parseUnary() };
    }
    return parsePower();
  }

  function parsePower() {
    const base = parsePrimary();
    if (isOp("^")) {
      consume();
      return { type: "binary", op: "^", left: base, right: parseUnary() };
    }
    return base;
  }

  function parseTerm() {
    let left = parseUnary();
    while (true) {
      if (isOp("*") || isOp("/")) {
        const op = consume().value;
        left = { type: "binary", op, left, right: parseUnary() };
      } else if (startsPrimary(peek())) {
        left = { type: "binary", op: "*", left, right: parseUnary() };
      } else {
        break;
      }
    }
    return left;
  }

  function parseExpression() {
    let left = parseTerm();
    while (isOp("+") || isOp("-")) {
      const op = consume().value;
      left = { type: "binary", op, left, right: parseTerm() };
    }
    return left;
  }

  const ast = parseExpression();
  if (position !== tokens.length) throw new Error("方程式无法识别");
  return ast;
}

function tokenizeMath(source) {
  const tokens = [];
  let index = 0;
  while (index < source.length) {
    const char = source[index];
    if (/\s/.test(char)) {
      index += 1;
      continue;
    }
    if (/[0-9.]/.test(char)) {
      let end = index;
      while (end < source.length && /[0-9.]/.test(source[end])) end += 1;
      const value = Number.parseFloat(source.slice(index, end));
      if (!Number.isFinite(value)) throw new Error("方程式无法识别");
      tokens.push({ type: "num", value });
      index = end;
      continue;
    }
    if (/[a-z]/i.test(char)) {
      let end = index;
      while (end < source.length && /[a-z]/i.test(source[end])) end += 1;
      tokens.push({ type: "name", value: source.slice(index, end).toLowerCase() });
      index = end;
      continue;
    }
    if (char === "*" && source[index + 1] === "*") {
      tokens.push({ type: "op", value: "^" });
      index += 2;
      continue;
    }
    if ("+-*/^()".includes(char)) {
      tokens.push({ type: "op", value: char });
      index += 1;
      continue;
    }
    throw new Error("方程式无法识别");
  }
  return tokens;
}

const MATH_FUNCTIONS = new Set(["sin", "cos", "tan", "sqrt", "abs", "ln", "log", "exp"]);

function evalMath(node, x) {
  if (node.type === "number") return node.value;
  if (node.type === "variable") return x;
  if (node.type === "negate") return -evalMath(node.value, x);
  if (node.type === "function") {
    const value = evalMath(node.argument, x);
    switch (node.name) {
      case "sin":
        return Math.sin(value);
      case "cos":
        return Math.cos(value);
      case "tan":
        return Math.tan(value);
      case "sqrt":
        return Math.sqrt(value);
      case "abs":
        return Math.abs(value);
      case "ln":
        return Math.log(value);
      case "log":
        return Math.log(value);
      case "exp":
        return Math.exp(value);
      default:
        return NaN;
    }
  }
  const left = evalMath(node.left, x);
  const right = evalMath(node.right, x);
  switch (node.op) {
    case "+":
      return left + right;
    case "-":
      return left - right;
    case "*":
      return left * right;
    case "/":
      return left / right;
    case "^":
      return Math.pow(left, right);
    default:
      return NaN;
  }
}

export { formatNumber, formatEquationExponents, parseEquationSource, polynomialDegree, evalMath };

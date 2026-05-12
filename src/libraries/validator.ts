import { smartHR, RouteParameter, RouteParameters } from "@typings/smartHR";

function availableParametersTypes() {
  return [
    "boolean",
    "number",
    "string",
    "date",
    "array",
    "object"
  ];
}

function normalizeScheme(scheme: RouteParameters) {
  let type;
  let key;
  let schemeProperty;

  for (key in scheme) {
    schemeProperty = scheme[key] as RouteParameter;
    type = schemeProperty.GetOptProperty("type") as RouteParameter["type"];

    if (availableParametersTypes().indexOf(type) === -1) {
      throw new Error(`Некорректно определен тип параметра ${key} - "${type}"\nдоступные параметры: ${availableParametersTypes().join(", ")}`);
    }

    schemeProperty.SetProperty("store", schemeProperty.GetOptProperty("store", "query"));
    schemeProperty.SetProperty("optional", schemeProperty.GetOptProperty("optional", false));
    schemeProperty.SetProperty("description", schemeProperty.GetOptProperty("description", null));
    schemeProperty.SetProperty("val", schemeProperty.GetOptProperty("val", null));
    schemeProperty.SetProperty("nullable", schemeProperty.GetOptProperty("nullable", false));
    schemeProperty.SetProperty("min", schemeProperty.GetOptProperty("min", null));
    schemeProperty.SetProperty("max", schemeProperty.GetOptProperty("max", null));
    schemeProperty.SetProperty("format", schemeProperty.GetOptProperty("format", null));
    schemeProperty.SetProperty("items", schemeProperty.GetOptProperty("items", null));

    if (type == "array" && availableParametersTypes().indexOf(schemeProperty.items) === -1) {
      throw new Error(`Некорректно определен тип элемента массива ${key} - ${schemeProperty.items}\nДоступные типы: ${availableParametersTypes().join(", ")}`);
    }
  }

  return scheme;
}

function convertParameterValue(key: string, parameter: ParsedParameter, scheme: RouteParameter) {
  if (parameter === null) {
    return null;
  }

  const value = parameter.value;
  const type = scheme.type;
  const min = scheme.min;
  const max = scheme.max;
  const format = scheme.format;
  let convertedValue;

  if (type == "string" && format != "date") {
    convertedValue = IsEmptyValue(value) ? value : Trim(tools_web.convert_xss(String(value)));
    const stringLength = StrCharCount(convertedValue as string);

    if (min !== null && stringLength < min) {
      throw new Error(`Параметр ${key} должен быть минимум длины ${min}`);
    }

    if (max !== null && stringLength > max) {
      throw new Error(`Параметр ${key} должен быть минимум длины ${max}`);
    }

    return convertedValue;
  } else if (type == "number") {
    convertedValue = scheme.format === "real" ? OptReal(value, null) : OptInt(value, null);

    if (min !== null && convertedValue < min) {
      throw new Error(`Параметр ${key} должен быть не меньше ${min}`);
    }

    if (max !== null && convertedValue > max) {
      throw new Error(`Параметр ${key} должен быть не больше ${min}`);
    }

    return convertedValue;
  } else if (type == "date" || type == "string" && format == "date") {
    return OptDate(value, null);
  } else if (type == "boolean") {
    return tools_web.is_true(value);
  } else if (type == "array") {
    if (scheme.items == "object" || scheme.items == "array") {
      return (smartHR.lib.type.isString(value) ? tools.read_object(value) : value) as unknown[];
    } else {
      return smartHR.lib.type.makeArraySafe(
        (smartHR.lib.type.isString(value) ? tools.read_object(value) : value) as unknown[],
        scheme.items
      );
    }
  } else if (type == "object") {
    return smartHR.lib.type.isString(value) ? tools.read_object(value) : value;
  } else {
    throw new Error(`невозможно определить тип переменной ${key}`);
  }
}

type ParsedParameter = {
  store: RouteParameter["store"];
  value: unknown
};

type ParsedParameters = {
  [key: string]: ParsedParameter;
};

function parseParameters(req: Request) {
  const parameters: ParsedParameters = {};
  let key;

  const bodyParameters = tools.read_object<Object>(req.Body);

  for (key in bodyParameters) {
    parameters.SetProperty(key, {
      store: "body",
      value: bodyParameters[key]
    });
  }

  const queryParameters = req.Query;

  for (key in queryParameters) {
    parameters.SetProperty(key, {
      store: "query",
      value: queryParameters[key]
    });
  }

  return parameters;
}

export function parse(
  req: Request,
  scheme: RouteParameters
) {
  if (
    smartHR.lib.type.isUndef(scheme)
    || !smartHR.lib.type.isObject(scheme)
    || smartHR.lib.object.keys(scheme).length === 0
  ) {
    return {};
  }

  scheme = normalizeScheme(scheme);
  const parameters = parseParameters(req);

  let key;
  let parameter;
  let schemeParameter;
  let parameterValue;
  let defaultValue;
  const result = {};

  for (key in scheme) {
    parameter = parameters.GetOptProperty(key, null);
    schemeParameter = scheme[key] as RouteParameter;

    if (parameter === null && !schemeParameter.optional) {
      throw new Error(`параметр ${key} обязателен`);
    }

    if (parameter !== null && parameter.store != schemeParameter.store) {
      throw new Error(`Параметр ${key} должен быть передан в ${schemeParameter.store}`);
    }

    parameterValue = convertParameterValue(key, parameter, schemeParameter);

    defaultValue = schemeParameter.GetOptProperty("val", null);

    if (smartHR.lib.type.isDef(defaultValue) && smartHR.lib.type.isNull(parameterValue)) {
      parameterValue = defaultValue;
    }

    if (
      !schemeParameter.optional
      && (
        schemeParameter.type == "string" && !smartHR.lib.type.isString(parameterValue)
        || schemeParameter.type == "number" && !smartHR.lib.type.isNumber(parameterValue)
        || schemeParameter.type == "boolean" && !smartHR.lib.type.isBoolean(parameterValue)
        || schemeParameter.type == "array" && !smartHR.lib.type.isArray(parameterValue)
        || schemeParameter.type == "object" && !smartHR.lib.type.isObject(parameterValue)
      )
    ) {
      throw new Error(`Принимаемый параметр ${key} должен иметь тип ${schemeParameter.type}: ${parameterValue}`)
    }

    if (parameterValue == undefined && !schemeParameter.nullable) {
      throw new Error(`параметр ${key} не может быть undefined`);
    }

    result.SetProperty(key, parameterValue);
  }

  return result;
}

export function isCurrentDateInRange(startDate: Date = CurDate, finishDate: Date = CurDate) {
  const currentDate = CurDate;

  return DateDiff(startDate, currentDate) <= 0 && DateDiff(finishDate, currentDate) >= 0;
}

/**
 * Проверка на включение сотрудника в группу
 * @param personId ID проверяемого сотрудника
 * @param groupID ID проверяемой группы
 * @returns
 */
export function isUserInGroup(personId: number, groupID: number): boolean {
  return !smartHR.lib.type.isNull(ArrayOptFirstElem(XQuery("for $elem in group_collaborators where group_id = "+groupID+" and collaborator_id = "+personId+" return $elem")));
}

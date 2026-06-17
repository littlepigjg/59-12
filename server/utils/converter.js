class DataConverter {
  static toJSON(data, pretty = true) {
    return pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data);
  }

  static flattenFields(fields, prefix = '') {
    const result = [];
    fields.forEach(field => {
      const fullName = prefix ? `${prefix}.${field.name}` : field.name;
      const fullLabel = prefix ? `${prefix}.${field.label || field.name}` : (field.label || field.name);

      if (field.type === 'object' && field.rule && field.rule.fields) {
        result.push(...this.flattenFields(field.rule.fields, fullLabel));
      } else if (field.type === 'array') {
        result.push({ name: fullName, label: fullLabel, type: field.type });
      } else {
        result.push({ name: fullName, label: fullLabel, type: field.type });
      }
    });
    return result;
  }

  static getNestedValue(obj, path) {
    return path.split('.').reduce((current, key) => {
      return current && current[key] !== undefined ? current[key] : null;
    }, obj);
  }

  static formatCSVValue(value) {
    if (value === null || value === undefined) {
      return '';
    }
    if (typeof value === 'object') {
      value = JSON.stringify(value);
    }
    if (typeof value === 'string') {
      value = value.replace(/"/g, '""');
      if (value.includes(',') || value.includes('\n') || value.includes('"')) {
        value = `"${value}"`;
      }
    }
    return value;
  }

  static toCSV(data, fields, includeBOM = true) {
    if (!Array.isArray(data) || data.length === 0) {
      return includeBOM ? '\uFEFF' : '';
    }

    const flatFields = this.flattenFields(fields);
    const headers = flatFields.map(f => f.label);
    const fieldPaths = flatFields.map(f => f.name);

    let csv = headers.join(',') + '\n';

    data.forEach(row => {
      const values = fieldPaths.map(path => {
        const value = this.getNestedValue(row, path);
        return this.formatCSVValue(value);
      });
      csv += values.join(',') + '\n';
    });

    return includeBOM ? '\uFEFF' + csv : csv;
  }

  static downloadJSON(res, data, filename = 'data.json') {
    const jsonData = this.toJSON(data);
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(jsonData);
  }

  static downloadCSV(res, data, fields, filename = 'data.csv') {
    const csvData = this.toCSV(data, fields);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csvData);
  }

  static formatValue(value) {
    if (value === null || value === undefined) {
      return 'null';
    }
    if (typeof value === 'boolean') {
      return value ? '是' : '否';
    }
    if (typeof value === 'number') {
      return value.toLocaleString();
    }
    return String(value);
  }
}

module.exports = DataConverter;

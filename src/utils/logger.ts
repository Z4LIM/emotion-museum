// 日志级别
export enum LogLevel {
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
  FATAL = 'fatal'
}

// 日志接口
export interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  context?: string;
  data?: any;
  error?: any;
}

// 日志配置接口
export interface LoggerConfig {
  minLevel: LogLevel;
  enableConsole: boolean;
  enableStructured: boolean;
}

// 默认配置
const defaultConfig: LoggerConfig = {
  minLevel: LogLevel.INFO,
  enableConsole: true,
  enableStructured: true
};

// 日志级别权重
const levelWeights: Record<LogLevel, number> = {
  [LogLevel.DEBUG]: 0,
  [LogLevel.INFO]: 1,
  [LogLevel.WARN]: 2,
  [LogLevel.ERROR]: 3,
  [LogLevel.FATAL]: 4
};

class Logger {
  private config: LoggerConfig;

  constructor(config: Partial<LoggerConfig> = {}) {
    this.config = { ...defaultConfig, ...config };
  }

  // 检查日志级别是否应该被记录
  private shouldLog(level: LogLevel): boolean {
    return levelWeights[level] >= levelWeights[this.config.minLevel];
  }

  // 格式化日志条目
  private formatLog(entry: LogEntry): string {
    const { level, message, timestamp, context, data, error } = entry;
    let logStr = `[${timestamp}] [${level.toUpperCase()}]`;
    
    if (context) {
      logStr += ` [${context}]`;
    }
    
    logStr += `: ${message}`;
    
    if (data) {
      logStr += ` ${JSON.stringify(data)}`;
    }
    
    if (error) {
      logStr += `\nError: ${error.message}\n${error.stack || ''}`;
    }
    
    return logStr;
  }

  // 记录日志
  private log(level: LogLevel, message: string, options: { context?: string; data?: any; error?: any } = {}) {
    if (!this.shouldLog(level)) return;

    const entry: LogEntry = {
      level,
      message,
      timestamp: new Date().toISOString(),
      context: options.context,
      data: options.data,
      error: options.error
    };

    if (this.config.enableConsole) {
      const logStr = this.formatLog(entry);
      switch (level) {
        case LogLevel.DEBUG:
          console.debug(logStr);
          break;
        case LogLevel.INFO:
          console.info(logStr);
          break;
        case LogLevel.WARN:
          console.warn(logStr);
          break;
        case LogLevel.ERROR:
        case LogLevel.FATAL:
          console.error(logStr);
          break;
      }
    }

    if (this.config.enableStructured) {
      // 这里可以添加结构化日志的处理逻辑，例如发送到日志服务
      // 暂时只是在控制台输出结构化格式
      console.log('STRUCTURED_LOG:', JSON.stringify(entry));
    }
  }

  // 调试日志
  debug(message: string, options?: { context?: string; data?: any }) {
    this.log(LogLevel.DEBUG, message, options);
  }

  // 信息日志
  info(message: string, options?: { context?: string; data?: any }) {
    this.log(LogLevel.INFO, message, options);
  }

  // 警告日志
  warn(message: string, options?: { context?: string; data?: any; error?: any }) {
    this.log(LogLevel.WARN, message, options);
  }

  // 错误日志
  error(message: string, options?: { context?: string; data?: any; error?: any }) {
    this.log(LogLevel.ERROR, message, options);
  }

  // 致命错误日志
  fatal(message: string, options?: { context?: string; data?: any; error?: any }) {
    this.log(LogLevel.FATAL, message, options);
  }

  // 设置配置
  setConfig(config: Partial<LoggerConfig>) {
    this.config = { ...this.config, ...config };
  }
}

// 导出单例实例
export const logger = new Logger();

export default logger;
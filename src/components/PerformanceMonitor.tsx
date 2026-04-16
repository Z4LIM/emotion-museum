import React, { useEffect } from 'react';
import { onCLS, onFCP, onLCP, onTTFB } from 'web-vitals';

const PerformanceMonitor: React.FC = () => {
  useEffect(() => {
    // 报告性能指标
    const reportMetric = (metric: any) => {
      console.log('Performance Metric:', metric);
      // 这里可以将性能指标发送到监控服务
      // 例如：analytics.track(metric.name, metric.value);
    };

    // 收集各种性能指标
    onCLS(reportMetric);
    onFCP(reportMetric);
    onLCP(reportMetric);
    onTTFB(reportMetric);
  }, []);

  return null; // 这个组件不渲染任何内容
};

export default PerformanceMonitor;
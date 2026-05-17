import { motion } from 'framer-motion';
import { Heart, Sparkles, Shield, HelpCircle } from 'lucide-react';
import { Card } from '../components/ui';
import { FadeIn, FloatAnimation } from '../components/motion';

const features = [
  {
    icon: Heart,
    title: '情绪接住',
    description: '每一种真实的情绪都值得被温柔对待。我们不是要解决问题，而是要让你感受到被理解。'
  },
  {
    icon: Sparkles,
    title: '时代共鸣',
    description: '你的情绪不是孤例。在这个时代的夜晚，有无数人正在经历着相似的感受。'
  },
  {
    icon: Shield,
    title: '隐私保护',
    description: '你的情绪只属于你自己。所有数据都保存在本地，不会上传到任何服务器。'
  }
];

const faqs = [
  {
    question: '情绪博物馆是什么？',
    answer: '情绪博物馆是一个以情绪表达为入口，以时代共鸣为核心的情绪互动产品。我们相信，每一种情绪都值得被看见，而你也不是一个人。'
  },
  {
    question: '我的数据安全吗？',
    answer: '非常安全。所有数据都保存在你的浏览器本地，不会发送到任何服务器。清理浏览器缓存会删除本地数据。'
  },
  {
    question: '情绪标签有什么用？',
    answer: '标签可以帮助我们更好地理解你的情绪类型，并展示相关的共鸣内容。你也可以不选择标签，系统会根据内容自动识别。'
  },
  {
    question: '同频样本是什么？',
    answer: '同频样本是来自其他用户的真实情绪表达（已匿名化处理），用于展示「你不是一个人」的感受。我们希望用群体共鸣来温暖每一个孤独的时刻。'
  }
];

export default function AboutPage() {
  return (
    <div className="min-h-[calc(100vh-200px)] px-4 py-12 md:py-16">
      <div className="mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-16 text-center"
        >
          <FloatAnimation preset="gentle" className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full hero-core">
            <Sparkles className="h-10 w-10 text-white" />
          </FloatAnimation>
          <h1 className="mb-4 text-4xl font-bold gradient-text md:text-5xl">关于情绪博物馆</h1>
          <p className="mx-auto max-w-2xl text-lg leading-8 text-gray-600">
            一个让情绪被看见、让共鸣发生、也让你在时代噪音里重新靠近自己的地方。
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {features.map((feature, index) => (
            <FadeIn key={feature.title} delay={index * 0.1} preset="secondary">
              <Card variant="exhibit" className="h-full text-center" hover>
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/70 shadow-lg shadow-primary-100/40">
                  <feature.icon className="h-7 w-7 text-primary-500" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">{feature.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{feature.description}</p>
              </Card>
            </FadeIn>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-16"
        >
          <div className="flex items-center gap-2 mb-6">
            <HelpCircle className="w-5 h-5 text-primary-500" />
            <h2 className="text-2xl font-bold gradient-text">常见问题</h2>
          </div>
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <FadeIn key={index} delay={index * 0.1} preset="secondary">
                <Card className="faq-card">
                  <h3 className="font-medium text-gray-800 mb-2">{faq.question}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{faq.answer}</p>
                </Card>
              </FadeIn>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="border-t border-gray-100 py-8 text-center"
        >
          <p className="text-gray-400 text-sm">
            情绪博物馆 · 你的情绪值得被看见
          </p>
        </motion.div>
      </div>
    </div>
  );
}

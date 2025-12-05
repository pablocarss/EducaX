"use client";
import { motion } from "framer-motion";

type Props = {
  title: string;
  desc: string;
  index?: number;
};

export default function AnimatedCard({ title, desc, index = 0 }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: 0.1 * index }}
      whileHover={{ scale: 1.02 }}
      className="rounded-2xl border bg-white dark:bg-zinc-900 p-6 shadow-sm"
    >
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{desc}</p>
    </motion.div>
  );
}


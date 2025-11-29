/**
 * Supabase 客户端配置文件
 *
 * Supabase 是一个开源的 Firebase 替代品，提供：
 * - PostgreSQL 数据库
 * - 实时订阅
 * - 认证服务
 * - 文件存储
 *
 * 官方文档：https://supabase.com/docs
 */

// 从 supabase-js 库导入 createClient 函数
import { createClient } from '@supabase/supabase-js'

// 从环境变量获取 Supabase 配置
// VITE_ 前缀是 Vite 框架的约定，表示这是客户端可访问的环境变量
// 这些变量定义在 .env 文件中
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL      // Supabase 项目的 URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY // Supabase 匿名公钥（用于客户端）

// 创建并导出 Supabase 客户端实例
// 其他文件可以通过 import { supabase } from '@/lib/supabase' 使用
export const supabase = createClient(supabaseUrl, supabaseKey)

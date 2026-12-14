const path = require('path')
const HtmlWebpackPlugin = require('html-webpack-plugin')
const { ModuleFederationPlugin } = require('webpack').container

/**
 * 两份产物共用一套配置：
 * 1. index 入口：独立运行时的页面（npm run dev / 直接打开 dist/index.html）
 * 2. remoteEntry.js：给 home-pc 加载的联邦容器，暴露 ./App
 */
module.exports = (env, argv) => {
  const isProd = argv.mode === 'production'

  return {
    entry: './src/index.jsx',
    output: {
      path: path.resolve(__dirname, 'dist'),
      filename: isProd ? '[name].[contenthash:8].js' : '[name].js',
      chunkFilename: isProd ? '[name].[contenthash:8].chunk.js' : '[name].chunk.js',
      // 生产环境子应用部署到独立域名/CDN 时，这里换成显式地址，否则远程 chunk 会解析到宿主域名下
      publicPath: 'auto',
      clean: true
    },
    resolve: {
      extensions: ['.js', '.jsx']
    },
    module: {
      rules: [
        {
          test: /\.jsx?$/,
          exclude: /node_modules/,
          use: 'babel-loader'
        },
        {
          test: /\.css$/,
          use: ['style-loader', 'css-loader']
        }
      ]
    },
    plugins: [
      new ModuleFederationPlugin({
        name: 'reactPc',
        filename: 'remoteEntry.js',
        exposes: {
          // 只暴露挂载入口，宿主不需要知道内部路由和组件结构
          './App': './src/App.jsx'
        },
        // 不共享依赖：React、业务库全部打进自己的 chunk，版本与宿主彻底解耦
        shared: {}
      }),
      new HtmlWebpackPlugin({
        template: './public/index.html'
      })
    ],
    devServer: {
      port: 3001,
      hot: true,
      // 宿主在 3000 端口跨域拉取 remoteEntry.js 和异步 chunk
      headers: {
        'Access-Control-Allow-Origin': '*'
      }
    },
    devtool: isProd ? false : 'eval-cheap-module-source-map'
  }
}

const path = require('path')
const HtmlWebpackPlugin = require('html-webpack-plugin')
const { VueLoaderPlugin } = require('vue-loader')
const { ModuleFederationPlugin } = require('webpack').container

module.exports = (env, argv) => {
  const isProd = argv.mode === 'production'

  return {
    // 独立运行入口：自己挂到 #root
    entry: './src/main.js',
    output: {
      path: path.resolve(__dirname, 'dist'),
      filename: isProd ? '[name].[contenthash:8].js' : '[name].js',
      chunkFilename: isProd ? '[name].[contenthash:8].chunk.js' : '[name].chunk.js',
      // auto：异步 chunk 按 remoteEntry.js 所在地址解析，被宿主跨域加载时不会跑到宿主域名下
      // 独立部署或走 CDN 时同样适用；如果要强制固定地址再改成显式 URL
      publicPath: 'auto',
      clean: true
    },
    resolve: {
      extensions: ['.js', '.vue'],
      alias: {
        '@': path.resolve(__dirname, 'src')
      }
    },
    module: {
      rules: [
        { test: /\.vue$/, use: 'vue-loader' },
        { test: /\.css$/, use: ['style-loader', 'css-loader'] }
      ]
    },
    plugins: [
      new VueLoaderPlugin(),
      new ModuleFederationPlugin({
        name: 'vuePc',
        // 暴露给 home-pc 的模块：bootstrap.js 导出 mount / unmount
        filename: 'remoteEntry.js',
        exposes: {
          './App': './src/bootstrap.js'
        },
        // 不共享依赖：Vue 自带一份，和宿主的 Vue 是两个独立实例
        shared: {}
      }),
      new HtmlWebpackPlugin({
        template: './public/index.html'
      })
    ],
    devServer: {
      port: 3002,
      hot: true,
      historyApiFallback: true,
      // 宿主从 3000 端口跨域拉 remoteEntry.js，本地调试必须放开跨域
      headers: {
        'Access-Control-Allow-Origin': '*'
      }
    },
    devtool: isProd ? false : 'eval-cheap-module-source-map'
  }
}

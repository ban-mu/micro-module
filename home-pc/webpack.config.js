const path = require('path')
const HtmlWebpackPlugin = require('html-webpack-plugin')
const { VueLoaderPlugin } = require('vue-loader')
const { ModuleFederationPlugin } = require('webpack').container

// 子应用地址集中在这里：本地开发指向子应用 dev server，生产换成 CDN 地址
const REACT_PC_REMOTE = process.env.REACT_PC_REMOTE || 'reactPc@http://localhost:3001/remoteEntry.js'
const VUE_PC_REMOTE = process.env.VUE_PC_REMOTE || 'vuePc@http://localhost:3002/remoteEntry.js'

module.exports = (env, argv) => {
  const isProd = argv.mode === 'production'

  return {
    entry: './src/main.js',
    output: {
      path: path.resolve(__dirname, 'dist'),
      filename: isProd ? '[name].[contenthash:8].js' : '[name].js',
      chunkFilename: isProd ? '[name].[contenthash:8].chunk.js' : '[name].chunk.js',
      publicPath: '/',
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
        name: 'homePc',
        // 宿主只做消费方，不向子应用暴露模块
        remotes: {
          reactPc: REACT_PC_REMOTE,
          vuePc: VUE_PC_REMOTE
          // vue-vite 是 Vite 构建，remoteEntry 为原生 ESM，webpack 的远程容器加载不了，
          // 因此不在 remotes 里注册，改由 src/remotes/index.js 用原生 import() 拉取
        },
        // 不共享依赖：宿主提供 Vue，子应用自带 React，互不干扰
        shared: {}
      }),
      new HtmlWebpackPlugin({
        template: './public/index.html'
      })
    ],
    devServer: {
      port: 3000,
      hot: true,
      historyApiFallback: true
    },
    devtool: isProd ? false : 'eval-cheap-module-source-map'
  }
}

const path = require("path")

module.exports = {
    entry: "./src/index.ts",
    output: {
        filename: "bundle.js",
        path: path.resolve(__dirname, "resources/dist"),
        libraryTarget: "this",
    }, module: {
        rules: [{
            test: /\.js$/, exclude: /node_modules/, use: {
                loader: "babel-loader",
                options: {
                    presets: ["@babel/preset-env"],
                },
            },
        }],
    },
    externals: {
        mediawiki: "mw", jquery: "$",
    }, mode: "production",
}
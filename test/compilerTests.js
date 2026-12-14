"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var fs = require("fs");
var path = require("path");
var compile = require("../tasks/modules/compile");
var es6_promise_1 = require("es6-promise");
var rimraf = require('rimraf');
exports.tests = {
    "grunt-ts `fast` compile feature": {
        "Successful compile with (fast === never) should NOT refresh fast cache": function (test) {
            test.expect(1);
            var options = { fast: "never" }, compileResult = { code: 0 }, result = compile.compileResultMeansFastCacheShouldBeRefreshed(options, compileResult);
            test.strictEqual(result, false);
            test.done();
        },
        "Successful compile with (fast === always) should refresh fast cache": function (test) {
            test.expect(1);
            var options = { fast: "always" }, compileResult = { code: 0 }, result = compile.compileResultMeansFastCacheShouldBeRefreshed(options, compileResult);
            test.strictEqual(result, true);
            test.done();
        },
        "Syntax error compile with (fast === never) should NOT refresh fast cache": function (test) {
            test.expect(1);
            var options = { fast: "never" }, compileResult = { code: 1 }, result = compile.compileResultMeansFastCacheShouldBeRefreshed(options, compileResult);
            test.strictEqual(result, false);
            test.done();
        },
        "Syntax error compile with (fast === always) should NOT refresh fast cache": function (test) {
            test.expect(1);
            var options = { fast: "always" }, compileResult = { code: 1 }, result = compile.compileResultMeansFastCacheShouldBeRefreshed(options, compileResult);
            test.strictEqual(result, false);
            test.done();
        },
        "Type error compile with (fast === always) and !failOnTypeErrors should refresh fast cache": function (test) {
            test.expect(1);
            var options = { fast: "always", failOnTypeErrors: false }, compileResult = { code: 2 }, result = compile.compileResultMeansFastCacheShouldBeRefreshed(options, compileResult);
            test.strictEqual(result, true);
            test.done();
        },
        "Type error compile with (fast === always) and failOnTypeErrors should NOT refresh fast cache": function (test) {
            test.expect(1);
            var options = { fast: "always", failOnTypeErrors: true }, compileResult = { code: 2 }, result = compile.compileResultMeansFastCacheShouldBeRefreshed(options, compileResult);
            test.strictEqual(result, false);
            test.done();
        },
        "Two compiles with (fast === watch) of same target in one process should clear cache only once": function (test) {
            var targetName = 'watchClearsOnce' + Date.now(), tsCacheDir = path.join(__dirname, '.tscache-watch-clears-once'), sentinel = path.join(tsCacheDir, targetName, 'sentinel.txt'), options = {
                fast: "watch",
                targetName: targetName,
                tsCacheDir: tsCacheDir,
                target: "es5",
                compiler: "tsc",
                verbose: false,
                testExecute: function () { return new es6_promise_1.Promise(function (resolve) { return resolve({ code: 0, output: "" }); }); }
            }, compilationInfo = { src: ['test/simple/ts/zoo.ts'] };
            rimraf.sync(tsCacheDir);
            compile.grunt.file.mkdir(path.join(tsCacheDir, targetName));
            fs.writeFileSync(sentinel, 'sentinel');
            compile.compileAllFiles(options, compilationInfo).then(function () {
                test.strictEqual(fs.existsSync(sentinel), false);
                fs.writeFileSync(sentinel, 'sentinel');
                return compile.compileAllFiles(options, compilationInfo);
            }).then(function () {
                test.strictEqual(fs.existsSync(sentinel), true);
                rimraf.sync(tsCacheDir);
                test.done();
            }, function (err) {
                rimraf.sync(tsCacheDir);
                test.ok(false, '' + err);
                test.done();
            });
        }
    }
};
//# sourceMappingURL=compilerTests.js.map
"use strict";
import * as fs from 'fs';
import * as path from 'path';
import * as nodeunit from 'nodeunit';
import {Promise} from 'es6-promise';
import * as compile from '../tasks/modules/compile';
var rimraf = require('rimraf');

export const tests : nodeunit.ITestGroup = {
  "grunt-ts `fast` compile feature": {
    "Successful compile with (fast === never) should NOT refresh fast cache": (test: nodeunit.Test) => {
      test.expect(1);
      const options: IGruntTSOptions = <any>{fast: "never"},
        compileResult: ICompileResult = <any>{code: 0},
        result = compile.compileResultMeansFastCacheShouldBeRefreshed(options, compileResult);

      test.strictEqual(result, false);
      test.done();
    },
    "Successful compile with (fast === always) should refresh fast cache": (test: nodeunit.Test) => {
      test.expect(1);
      const options: IGruntTSOptions = <any>{fast: "always"},
        compileResult: ICompileResult = <any>{code: 0},
        result = compile.compileResultMeansFastCacheShouldBeRefreshed(options, compileResult);

      test.strictEqual(result, true);
      test.done();
    },
    "Syntax error compile with (fast === never) should NOT refresh fast cache": (test: nodeunit.Test) => {
      test.expect(1);
      const options: IGruntTSOptions = <any>{fast: "never"},
        compileResult: ICompileResult = <any>{code: 1},
        result = compile.compileResultMeansFastCacheShouldBeRefreshed(options, compileResult);

      test.strictEqual(result, false);
      test.done();
    },
    "Syntax error compile with (fast === always) should NOT refresh fast cache": (test: nodeunit.Test) => {
      test.expect(1);
      const options: IGruntTSOptions = <any>{fast: "always"},
        compileResult: ICompileResult = <any>{code: 1},
        result = compile.compileResultMeansFastCacheShouldBeRefreshed(options, compileResult);

      test.strictEqual(result, false);
      test.done();
    },
    "Type error compile with (fast === always) and !failOnTypeErrors should refresh fast cache": (test: nodeunit.Test) => {
      test.expect(1);
      const options: IGruntTSOptions = <any>{fast: "always", failOnTypeErrors: false},
        compileResult: ICompileResult = <any>{code: 2},
        result = compile.compileResultMeansFastCacheShouldBeRefreshed(options, compileResult);

      test.strictEqual(result, true);
      test.done();
    },
    "Type error compile with (fast === always) and failOnTypeErrors should NOT refresh fast cache": (test: nodeunit.Test) => {
      test.expect(1);
      const options: IGruntTSOptions = <any>{fast: "always", failOnTypeErrors: true},
        compileResult: ICompileResult = <any>{code: 2},
        result = compile.compileResultMeansFastCacheShouldBeRefreshed(options, compileResult);

      test.strictEqual(result, false);
      test.done();
    },
    "Two compiles with (fast === watch) of same target in one process should clear cache only once": (test: nodeunit.Test) => {
      const targetName = 'watchClearsOnce' + Date.now(),
        tsCacheDir = path.join(__dirname, '.tscache-watch-clears-once'),
        sentinel = path.join(tsCacheDir, targetName, 'sentinel.txt'),
        options: IGruntTSOptions = <any>{
          fast: "watch",
          targetName: targetName,
          tsCacheDir: tsCacheDir,
          target: "es5",
          compiler: "tsc",
          verbose: false,
          testExecute: () => new Promise((resolve) => resolve(<any>{code: 0, output: ""}))
        },
        compilationInfo: IGruntTSCompilationInfo = <any>{src: ['test/simple/ts/zoo.ts']};

      rimraf.sync(tsCacheDir);
      compile.grunt.file.mkdir(path.join(tsCacheDir, targetName));
      fs.writeFileSync(sentinel, 'sentinel');

      compile.compileAllFiles(options, compilationInfo).then(() => {
        test.strictEqual(fs.existsSync(sentinel), false);
        fs.writeFileSync(sentinel, 'sentinel');
        return compile.compileAllFiles(options, compilationInfo);
      }).then(() => {
        test.strictEqual(fs.existsSync(sentinel), true);
        rimraf.sync(tsCacheDir);
        test.done();
      }, (err) => {
        rimraf.sync(tsCacheDir);
        test.ok(false, '' + err);
        test.done();
      });
    }
  }
};

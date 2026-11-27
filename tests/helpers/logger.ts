import chalk from "chalk";

class Logger {
  private getTime(): string {
    return new Date().toLocaleTimeString();
  }

  info(message: string): void {
    console.log(
      `${chalk.gray(this.getTime())} ${chalk.blue("[INFO]")} ${message}`,
    );
  }

  success(message: string): void {
    console.log(
      `${chalk.gray(this.getTime())} ${chalk.green("[PASS]")} ${message}`,
    );
  }

  warn(message: string): void {
    console.log(
      `${chalk.gray(this.getTime())} ${chalk.yellow("[WARN]")} ${message}`,
    );
  }

  error(message: string): void {
    console.log(
      `${chalk.gray(this.getTime())} ${chalk.red("[ERROR]")} ${message}`,
    );
  }

  debug(message: string): void {
    console.log(
      `${chalk.gray(this.getTime())} ${chalk.magenta("[DEBUG]")} ${message}`,
    );
  }
}

export default new Logger();

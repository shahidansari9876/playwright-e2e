pipeline {
    agent any

    triggers {
        githubPush()
    }

    options {
        timeout(time: 60, unit: 'MINUTES')
        timestamps()
        skipDefaultCheckout(false)
    }

    parameters {
        choice(name: 'TEST_ENV', choices: ['testing', 'uat'], description: 'Target environment')
    }

    environment {
        CI = 'true'
    }

    stages {
        stage('Install dependencies') {
            steps {
                sh 'npm ci'
            }
        }

        stage('Install Playwright browsers') {
            steps {
                sh '''
                    if [ "$(id -u)" -eq 0 ]; then
                        npx playwright install --with-deps chromium
                    elif command -v sudo >/dev/null 2>&1 && sudo -n true >/dev/null 2>&1; then
                        npx playwright install --with-deps chromium
                    else
                        echo "Jenkins agent has no passwordless sudo; installing browser only."
                        npx playwright install chromium
                    fi
                '''
            }
        }

        stage('Run Playwright tests') {
            steps {
                withCredentials([
                    string(credentialsId: 'USERNAME_LED', variable: 'USERNAME_LED'),
                    string(credentialsId: 'OTP_EMAIL', variable: 'OTP_EMAIL'),
                    string(credentialsId: 'MAILSLURP_API_KEY', variable: 'MAILSLURP_API_KEY'),
                    string(credentialsId: 'MAILSLURP_INBOX_ID', variable: 'MAILSLURP_INBOX_ID')
                ]) {
                    sh '''
                        case "$TEST_ENV" in
                            testing) export APP_URL="https://testing.ledsak.ai" ;;
                            uat) export APP_URL="https://ledsak.ai" ;;
                            *) echo "Unsupported TEST_ENV: $TEST_ENV" >&2; exit 1 ;;
                        esac
                        test -n "$USERNAME_LED" || { echo "Missing Jenkins credential: USERNAME_LED" >&2; exit 1; }
                        test -n "$OTP_EMAIL" || { echo "Missing Jenkins credential: OTP_EMAIL" >&2; exit 1; }
                        test -n "$MAILSLURP_API_KEY" || { echo "Missing Jenkins credential: MAILSLURP_API_KEY" >&2; exit 1; }
                        test -n "$MAILSLURP_INBOX_ID" || { echo "Missing Jenkins credential: MAILSLURP_INBOX_ID" >&2; exit 1; }
                        export OTP_EMAIL_TIMEOUT_MS=30000
                        npm run test:ci
                    '''
                }
            }
        }
    }

    post {
        always {
            sh 'npm run allure:ci || true'
            archiveArtifacts artifacts: 'playwright-report/**, allure-report/**, allure-results/**',
                allowEmptyArchive: true,
                fingerprint: false
            allure includeProperties: false,
                jdk: '',
                results: [[path: 'allure-results']]
        }
    }
}

#!/bin/bash
# The real terminal session behind the branches video: Priya's ticket, Jonas's comment, the conflict in both directions. Usage: session.sh (works in /tmp/login)
rm -rf /tmp/login /tmp/login.git /tmp/jonas; export HOME=/tmp/login-home; mkdir -p $HOME; export GIT_AUTHOR_DATE="2026-12-01T10:00:00Z" GIT_COMMITTER_DATE="2026-12-01T10:00:00Z" GIT_EDITOR=true
git config --global init.defaultBranch main; git config --global user.name Priya; git config --global user.email priya@example.com; git config --global advice.detachedHead false
r(){ echo "\$ $*"; eval "$*" 2>&1; echo; }
git init -q --bare /tmp/login.git; git init -q /tmp/login; cd /tmp/login; git remote add origin /tmp/login.git
printf 'OTP_LENGTH = 6\nOTP_EXPIRY_SECONDS = 300\n' > config.py; printf 'import config\n\ndef test_expiry():\n    assert config.OTP_EXPIRY_SECONDS == 300\n' > test_login.py; git add .; git commit -qm 'Add login service'; git push -qu origin main
r git switch -c feature/otp-expiry; r git branch
sed -i 's/= 300/= 120/' config.py; r git commit -qam "'Shorten OTP expiry to 120 s'"; sed -i 's/== 300/== 120/' test_login.py; r git commit -qam "'Update OTP expiry test'"; r git push -qu origin feature/otp-expiry
git clone -q /tmp/login.git /tmp/jonas; ( cd /tmp/jonas; git config user.name Jonas; git config user.email jonas@example.com; sed -i 's/= 300/= 300  # changes need security sign-off/' config.py; git commit -qam 'Note security policy on OTP expiry'; git push -q )
r git fetch -q origin; r git log --oneline --graph --all
echo "=== A. a merge: main is where we stand, the branch comes in"; git switch -q main; git merge -q origin/main; r git merge feature/otp-expiry; r cat config.py; r git merge --abort; git switch -q feature/otp-expiry
echo "=== B. a rebase, and 'keep mine' pressed on the top side"; r git rebase origin/main; r cat config.py; r git checkout --ours config.py; r cat config.py; git add config.py; r git rebase --continue; r git log --oneline --graph --all; r cat config.py; echo "--- the test now:"; python3 -c "import config; print(config.OTP_EXPIRY_SECONDS)"
git reset -q --hard origin/feature/otp-expiry
echo "=== C. the rebase again, both sides read"; r git rebase origin/main; printf 'OTP_LENGTH = 6\nOTP_EXPIRY_SECONDS = 120  # changes need security sign-off\n' > config.py; r git add config.py; r git rebase --continue; r git log --oneline --graph --all; r cat config.py; r git push; r git push --force-with-lease; r git log --oneline --graph --all
echo "=== D. fast forward"; git switch -q main; r git merge feature/otp-expiry; r git log --oneline --graph --all

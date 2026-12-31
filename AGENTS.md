# Agent instructions

After a code change is finished and checked, ship it to production and report when it is live.

## Ship the change

1. Commit the change with a clear message.
2. Push the branch to `origin`.
3. Open a pull request into `main` if one is not already open.
4. After the changes are complete, always merge that pull request into `main`. Do not leave the pull request open waiting for a separate merge request. Merge once the checks that block the merge have passed.
5. If a check fails, fix it and push again. Do not merge a failing change while checks that block the merge are failing.

## Check Vercel

After the merge lands on `main`:

1. Find the production deployment for the merge commit on the Vercel project `mytube`.
2. Wait until that deployment is `READY`, or until it fails.
3. Confirm the production alias `https://mytube-rouge-seven.vercel.app` is serving that deployment.

## Tell the user

When the production deployment finishes, say so in the chat. Include:

- Whether it succeeded or failed
- The production URL
- The time it became ready, in Asia/Calcutta (IST)

If it fails, include the failure and the Vercel deployment link.

# The multi-system stick (goal/G49.74)

One USB stick, five live systems, one SpiritOS node: the same node ID on every system, each system publishing into its own platform folder.

## What is on it

| Part | Size | Holds |
|---|---|---|
| BIOSBOOT | 2 MB | GRUB for old BIOS PCs |
| SPIRIT_BOOT (FAT32) | 512 MB | GRUB for UEFI PCs, and the menu, `grub.cfg` |
| SPIRIT_ISO (ext4) | 24 GB | the four Linux images, under `iso/` |
| GHOSTBSD | 4 GB | the GhostBSD image, written raw |
| SPIRIT_DATA (ext4) | 300 GB | the SpiritOS checkout, Node 24 for Linux, `start.sh`, `fetch.sh`, `packages/` |

The menu lists Fedora 45 (GNOME), openSUSE Tumbleweed (GNOME), Linux Mint 22.3 (Cinnamon), Debian 13.8 (Xfce) and GhostBSD 26.3 (Xfce). Each is a live system: it starts fresh at every boot.

## Starting the node

1. Boot a system from the stick's menu.
2. Open a terminal and mount SPIRIT_DATA. The Linux desktops show it among their drives; in GhostBSD: `sudo mount -t ext2fs /dev/ext2fs/SPIRIT_DATA /mnt`.
3. Run `sh <where it is mounted>/start.sh`.

`start.sh` installs what the system lacks from the kept packages, offline (git on every system, Node too on GhostBSD), then starts the node on port 65432 from the checkout on SPIRIT_DATA.

Shut a Linux system down properly before starting GhostBSD: after a pulled plug the data part's journal is left open, and FreeBSD refuses to mount it until a Linux on the stick has started once.

## Renewing the kept packages

In a system with network, run `sh <where it is mounted>/fetch.sh`. It fetches that system's newest git (and Node on FreeBSD), with what its live image lacks, into `packages/<system>/`, and replaces the old set only when the fetch brought something.

## Building it again

From a Linux with the stick as `/dev/sdX` (all on it is lost):

1. Parts: `sgdisk --zap-all`, then BIOSBOOT (ef02, 2M), SPIRIT_BOOT (ef00, 512M), SPIRIT_ISO (8300, 24G), GHOSTBSD (a503, 4G), SPIRIT_DATA (8300, 300G); `mkfs.vfat -F32 -n SPIRIT_BOOT`, `mkfs.ext4 -L SPIRIT_ISO`, `mkfs.ext4 -L SPIRIT_DATA`.
2. The Linux images into `iso/` on SPIRIT_ISO, under the names `grub.cfg` gives; GhostBSD written to its part with `dd`, its label GHOSTBSD is the image's own.
3. GRUB: `grub-install --target=x86_64-efi --efi-directory=<SPIRIT_BOOT> --boot-directory=<SPIRIT_BOOT>/boot --removable --no-nvram`, then `grub-install --target=i386-pc --boot-directory=<SPIRIT_BOOT>/boot /dev/sdX`, and this folder's `grub.cfg` into `<SPIRIT_BOOT>/boot/grub/`.
4. SPIRIT_DATA: the SpiritOS checkout, Node 24's linux-x64 tarball unpacked under `node/`, this folder's `start.sh` and `fetch.sh`, an empty `packages/`, all of it writable by every user.
5. Boot each system once with network and run `fetch.sh` (Fedora brings git itself).

A new image means new file names in `grub.cfg`, and a new `fetch.sh` run in that system.

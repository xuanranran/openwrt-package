# SPDX-License-Identifier: GPL-2.0-only

NETDATA_GO_PLUGINS:=go scripts statsd ipmi ebpf netflow
NETDATA_GO_SELECTED:=$(strip $(foreach p,$(NETDATA_GO_PLUGINS),$(CONFIG_PACKAGE_netdata-plugin-$(p))))
NETDATA_RUST_SELECTED:=$(strip $(foreach p,otel netflow systemd-journal,$(CONFIG_PACKAGE_netdata-plugin-$(p))))

# Official feeds use versioned Go packages; sbwml's feed uses golang/go-cross.
NETDATA_VERSIONED_GO:=$(wildcard $(TOPDIR)/feeds/packages/lang/golang/golang1.27/Makefile)
NETDATA_GO_PACKAGE:=$(if $(NETDATA_VERSIONED_GO),golang1.27,golang)
NETDATA_FEED_GO_ROOT:=$(STAGING_DIR_HOSTPKG)/lib/$(if $(NETDATA_VERSIONED_GO),go-1.27,go-cross)

# DUMP scans do not load .config; keep conditional dependencies discoverable.
PKG_BUILD_DEPENDS+=$(foreach p,$(NETDATA_GO_PLUGINS),PACKAGE_netdata-plugin-$(p)&&NETDATA_FEED_TOOLCHAINS:$(NETDATA_GO_PACKAGE)/host)
PKG_BUILD_DEPENDS+=$(foreach p,otel netflow systemd-journal,PACKAGE_netdata-plugin-$(p)&&NETDATA_FEED_TOOLCHAINS:$(if $(NETDATA_CORE_RUST),libstd-rust,rust/host))

ifneq ($(NETDATA_GO_SELECTED),)
include $(TOPDIR)/feeds/packages/lang/golang/golang-values.mk
NETDATA_GO_ROOT:=$(if $(CONFIG_NETDATA_EXTERNAL_TOOLCHAINS),$(NETDATA_GO_ROOT),$(NETDATA_FEED_GO_ROOT))
export GOROOT:=$(NETDATA_GO_ROOT)
export GOOS:=linux
export GOARCH:=$(GO_ARCH)
export GOARM:=$(GO_ARM)
export GOARM64:=$(GO_ARM64)
export GOMIPS:=$(GO_MIPS)
export GOMIPS64:=$(GO_MIPS64)
export GOTOOLCHAIN:=local
export GOCACHE:=$(TMP_DIR)/netdata-go-build
export GOMODCACHE:=$(DL_DIR)/go-mod-cache
export CC:=$(TARGET_CC)
export CXX:=$(TARGET_CXX)
endif

ifneq ($(NETDATA_RUST_SELECTED),)
ifeq ($(CONFIG_NETDATA_EXTERNAL_TOOLCHAINS)$(NETDATA_CORE_RUST),)
# OpenWrt 25.12 builds rustc and the target standard library in packages.
include $(TOPDIR)/feeds/packages/lang/rust/rust-values.mk
NETDATA_RUST_TARGET:=$(RUSTC_TARGET_ARCH)
NETDATA_RUSTC:=$(STAGING_DIR)/host/bin/rustc
NETDATA_CARGO:=$(STAGING_DIR)/host/bin/cargo
export CARGO_HOME
export RUSTFLAGS:=$(CARGO_RUSTFLAGS)
endif
ifneq ($(NETDATA_RUSTC),)
export RUSTC:=$(NETDATA_RUSTC)
export CARGO:=$(NETDATA_CARGO)
export CARGO_TARGET_$(subst -,_,$(call toupper,$(NETDATA_RUST_TARGET)))_LINKER:=$(TARGET_CC_NOCACHE)
CMAKE_OPTIONS+=-DRust_CARGO_TARGET=$(NETDATA_RUST_TARGET)
CMAKE_OPTIONS+=-DRust_COMPILER=$(RUSTC) -DRust_CARGO=$(CARGO)
else
# OpenWrt's cmake.mk supplies the target, compiler and Cargo environment.
include $(INCLUDE_DIR)/rust-values.mk
endif
CMAKE_OPTIONS+=-DRust_RESOLVE_RUSTUP_TOOLCHAINS=Off
export CC:=$(TARGET_CC_NOCACHE)
export TARGET_CC:=$(TARGET_CC_NOCACHE)
export TARGET_CFLAGS:=$(TARGET_CFLAGS) $(RUSTC_CFLAGS)
endif

ifneq ($(NETDATA_GO_SELECTED)$(NETDATA_RUST_SELECTED),)
export PATH:=$(if $(NETDATA_GO_SELECTED),$(NETDATA_GO_ROOT)/bin:)$(if $(NETDATA_CARGO),$(dir $(NETDATA_CARGO)):)$(STAGING_DIR_HOSTPKG)/bin:$(PATH)
endif
